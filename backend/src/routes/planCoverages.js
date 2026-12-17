const express = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const planCoveragesController = require('../controllers/planCoverages');
const {
  validatePlanCoverageIds,
  validateCreatePlanCoverageRequest,
  validateUpdatePlanCoverageRequest
} = require('../dtos/planCoverages/request');

const router = express.Router();

router.get('/', asyncHandler(planCoveragesController.list));
router.get(
  '/:planId/:coverageId',
  validatePlanCoverageIds,
  asyncHandler(planCoveragesController.getByIds)
);
router.post(
  '/',
  validateCreatePlanCoverageRequest,
  asyncHandler(planCoveragesController.create)
);
router.put(
  '/:planId/:coverageId',
  validatePlanCoverageIds,
  validateUpdatePlanCoverageRequest,
  asyncHandler(planCoveragesController.update)
);
router.delete(
  '/:planId/:coverageId',
  validatePlanCoverageIds,
  asyncHandler(planCoveragesController.remove)
);

module.exports = router;
