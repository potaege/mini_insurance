const express = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const ordersController = require('../controllers/orders');
const {
  validateCreateOrderRequest,
  validateOrderId
} = require('../dtos/orders/request');

const router = express.Router();

router.post('/', validateCreateOrderRequest, asyncHandler(ordersController.create));
router.patch(
  '/:id/cancel',
  validateOrderId,
  asyncHandler(ordersController.cancel)
);
router.patch(
  '/:id/complete',
  validateOrderId,
  asyncHandler(ordersController.complete)
);

module.exports = router;
