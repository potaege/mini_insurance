const plansRepository = require('../repositories/plans');
const planCoveragesRepository = require('../repositories/planCoverages');
const premiumRatesRepository = require('../repositories/premiumRates');
const withTransaction = require('./withTransaction');

function findAll() {
  return plansRepository.findAll();
}

async function findAllDetails() {
  const [plans, planCoverages, premiumRates] = await Promise.all([
    plansRepository.findAll(),
    planCoveragesRepository.findAll(),
    premiumRatesRepository.findAll()
  ]);

  return { plans, planCoverages, premiumRates };
}

function findById(id) {
  return plansRepository.findById(id);
}

async function findDetailById(id) {
  const plan = await plansRepository.findById(id);

  if (!plan) {
    return null;
  }

  const [planCoverages, premiumRates] = await Promise.all([
    planCoveragesRepository.findByPlanId(id),
    premiumRatesRepository.findByPlanId(id)
  ]);

  return { plan, planCoverages, premiumRates };
}

function create(plan) {
  return withTransaction((connection) =>
    plansRepository.create(plan, connection)
  );
}

function updateById(id, plan) {
  return withTransaction((connection) =>
    plansRepository.updateById(id, plan, connection)
  );
}

function deleteById(id) {
  return withTransaction((connection) =>
    plansRepository.deleteById(id, connection)
  );
}

module.exports = {
  findAll,
  findAllDetails,
  findById,
  findDetailById,
  create,
  updateById,
  deleteById
};
