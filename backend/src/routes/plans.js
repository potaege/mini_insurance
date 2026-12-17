const express = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const plansController = require('../controllers/plans');
const {
  validatePlanRequest,
  validatePlanId
} = require('../dtos/plans/request');

const router = express.Router();

router.get('/', asyncHandler(plansController.list));
router.get('/details', asyncHandler(plansController.listDetails));
router.get('/:id', validatePlanId, asyncHandler(plansController.getById));
router.post('/', validatePlanRequest, asyncHandler(plansController.create));
router.put(
  '/:id',
  validatePlanId,
  validatePlanRequest,
  asyncHandler(plansController.update)
);
router.delete('/:id', validatePlanId, asyncHandler(plansController.remove));

module.exports = router;
