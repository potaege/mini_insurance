const express = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const categoriesController = require('../controllers/categories');
const {
  validateCategoryRequest,
  validateCategoryId
} = require('../dtos/categories/request');

const router = express.Router();

router.get('/', asyncHandler(categoriesController.list));
router.get('/:id', validateCategoryId, asyncHandler(categoriesController.getById));
router.post('/', validateCategoryRequest, asyncHandler(categoriesController.create));
router.put(
  '/:id',
  validateCategoryId,
  validateCategoryRequest,
  asyncHandler(categoriesController.update)
);
router.delete('/:id', validateCategoryId, asyncHandler(categoriesController.remove));

module.exports = router;
