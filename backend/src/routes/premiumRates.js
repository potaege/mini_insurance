const express = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const premiumRatesController = require('../controllers/premiumRates');
const {
  validatePremiumRateRequest,
  validatePremiumRateId
} = require('../dtos/premiumRates/request');

const router = express.Router();

router.get('/', asyncHandler(premiumRatesController.list));
router.get('/:id', validatePremiumRateId, asyncHandler(premiumRatesController.getById));
router.post(
  '/',
  validatePremiumRateRequest,
  asyncHandler(premiumRatesController.create)
);
router.put(
  '/:id',
  validatePremiumRateId,
  validatePremiumRateRequest,
  asyncHandler(premiumRatesController.update)
);
router.delete('/:id', validatePremiumRateId, asyncHandler(premiumRatesController.remove));

module.exports = router;
