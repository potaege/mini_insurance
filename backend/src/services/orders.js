const ordersRepository = require('../repositories/orders');
const orderPlansRepository = require('../repositories/orderPlans');
const orderPlanInsuredsRepository = require('../repositories/orderPlanInsureds');
const premiumRatesRepository = require('../repositories/premiumRates');
const withTransaction = require('./withTransaction');

const MAX_TOTAL_CENTS = 999999999999n;

function getAge(birthday, asOfDate) {
  const [birthYear, birthMonth, birthDay] = birthday
    .split('-')
    .map(Number);
  let age = asOfDate.getUTCFullYear() - birthYear;

  if (
    asOfDate.getUTCMonth() + 1 < birthMonth ||
    (asOfDate.getUTCMonth() + 1 === birthMonth &&
      asOfDate.getUTCDate() < birthDay)
  ) {
    age -= 1;
  }

  return age;
}

function toCents(amount) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(amount));

  if (!match) {
    throw new Error('Premium rate contains an invalid premium amount');
  }

  return BigInt(match[1]) * 100n + BigInt((match[2] || '').padEnd(2, '0'));
}

function toDecimal(cents) {
  if (cents <= 0n || cents > MAX_TOTAL_CENTS) {
    const error = new Error('Calculated total exceeds the supported order amount');
    error.code = 'ORDER_TOTAL_OUT_OF_RANGE';
    throw error;
  }

  return `${cents / 100n}.${String(cents % 100n).padStart(2, '0')}`;
}

async function findPremium(planId, age, connection) {
  if (age < 0) {
    const error = new Error('Insured birthday cannot be in the future');
    error.code = 'INVALID_INSURED_BIRTHDAY';
    throw error;
  }

  const rates = await premiumRatesRepository.findByPlanAndAge(
    planId,
    age,
    connection
  );

  if (rates.length === 0) {
    const error = new Error(
      `No premium rate found for plan ${planId} at age ${age}`
    );
    error.code = 'PREMIUM_RATE_NOT_FOUND';
    throw error;
  }

  if (rates.length > 1) {
    const error = new Error(
      `Multiple premium rates match plan ${planId} at age ${age}`
    );
    error.code = 'PREMIUM_RATE_AMBIGUOUS';
    throw error;
  }

  return rates[0].premium;
}

function create(order) {
  return withTransaction(async (connection) => {
    const { order_plans, ...orderValues } = order;
    const asOfDate = new Date();
    const createdOrder = await ordersRepository.create(
      { ...orderValues, total: '0.00' },
      connection
    );
    const createdOrderPlans = [];
    let orderTotalCents = 0n;

    for (const orderPlan of order_plans) {
      const pricedInsureds = [];

      for (const insured of orderPlan.insureds) {
        const age = getAge(insured.birthday, asOfDate);
        const premium = await findPremium(
          orderPlan.plan_id,
          age,
          connection
        );

        pricedInsureds.push({ ...insured, premium });
      }

      const orderPlanTotalCents = pricedInsureds.reduce(
        (total, insured) => total + toCents(insured.premium),
        0n
      );
      const orderPlanTotal = toDecimal(orderPlanTotalCents);
      const createdOrderPlan = await orderPlansRepository.create(
        createdOrder.id,
        { ...orderPlan, total: orderPlanTotal },
        connection
      );
      const createdInsureds = await orderPlanInsuredsRepository.createMany(
        createdOrderPlan.id,
        pricedInsureds,
        connection
      );
      const updatedOrderPlan =
        await orderPlansRepository.updateTotalFromInsureds(
          createdOrderPlan.id,
          connection
        );

      createdOrderPlans.push({
        ...updatedOrderPlan,
        insureds: createdInsureds
      });
      orderTotalCents += orderPlanTotalCents;
    }

    toDecimal(orderTotalCents);
    const updatedOrder = await ordersRepository.updateTotalFromOrderPlans(
      createdOrder.id,
      connection
    );

    return { ...updatedOrder, order_plans: createdOrderPlans };
  });
}

async function changeStatus(id, status) {
  return withTransaction(async (connection) => {
    const order = await ordersRepository.findById(id, connection, true);

    if (!order) {
      return null;
    }

    if (order.status === status) {
      return order;
    }

    if (order.status === 'PAID' || order.status === 'CANCELLED') {
      const error = new Error(
        `Order status cannot be changed from ${order.status} to ${status}`
      );
      error.code = 'ORDER_STATUS_CONFLICT';
      throw error;
    }

    return ordersRepository.updateStatus(id, status, connection);
  });
}

function cancel(id) {
  return changeStatus(id, 'CANCELLED');
}

function complete(id) {
  return changeStatus(id, 'PAID');
}

module.exports = { create, cancel, complete };
