const express = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const insurersController = require('../controllers/insurers');
const {
  validateInsurerRequest,
  validateInsurerId
} = require('../dtos/insurers/request');

const router = express.Router();

router.get('/', asyncHandler(insurersController.list));
router.get('/:id', validateInsurerId, asyncHandler(insurersController.getById));
router.post('/', validateInsurerRequest, asyncHandler(insurersController.create));
router.put(
  '/:id',
  validateInsurerId,
  validateInsurerRequest,
  asyncHandler(insurersController.update)
);
router.delete('/:id', validateInsurerId, asyncHandler(insurersController.remove));

module.exports = router;
