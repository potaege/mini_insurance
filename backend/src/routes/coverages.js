const express = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const coveragesController = require('../controllers/coverages');
const {
  validateCoverageRequest,
  validateCoverageId
} = require('../dtos/coverages/request');

const router = express.Router();

router.get('/', asyncHandler(coveragesController.list));
router.get('/:id', validateCoverageId, asyncHandler(coveragesController.getById));
router.post('/', validateCoverageRequest, asyncHandler(coveragesController.create));
router.put(
  '/:id',
  validateCoverageId,
  validateCoverageRequest,
  asyncHandler(coveragesController.update)
);
router.delete('/:id', validateCoverageId, asyncHandler(coveragesController.remove));

module.exports = router;
