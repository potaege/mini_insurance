const ordersService = require('../services/orders');
const {
  toOrderResponse,
  toOrderStatusResponse
} = require('../dtos/orders/response');

async function create(req, res) {
  const order = await ordersService.create(req.validatedOrder);
  res.status(201).json(toOrderResponse(order));
}

async function cancel(req, res) {
  const order = await ordersService.cancel(req.validatedOrderId);

  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  res.json(toOrderStatusResponse(order));
}

async function complete(req, res) {
  const order = await ordersService.complete(req.validatedOrderId);

  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  res.json(toOrderStatusResponse(order));
}

module.exports = { create, cancel, complete };
