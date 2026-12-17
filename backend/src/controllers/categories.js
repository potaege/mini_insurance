const categoriesService = require('../services/categories');
const {
  toCategoryResponse,
  toCategoryListResponse
} = require('../dtos/categories/response');

async function list(req, res) {
  const categories = await categoriesService.findAll();
  res.json(toCategoryListResponse(categories));
}

async function getById(req, res) {
  const category = await categoriesService.findById(req.validatedCategoryId);

  if (!category) {
    res.status(404).json({ error: 'Category not found' });
    return;
  }

  res.json(toCategoryResponse(category));
}

async function create(req, res) {
  const category = await categoriesService.create(req.validatedCategory.name);
  res.status(201).json(toCategoryResponse(category));
}

async function update(req, res) {
  const category = await categoriesService.updateById(
    req.validatedCategoryId,
    req.validatedCategory.name
  );

  if (!category) {
    res.status(404).json({ error: 'Category not found' });
    return;
  }

  res.json(toCategoryResponse(category));
}

async function remove(req, res) {
  const deleted = await categoriesService.deleteById(req.validatedCategoryId);

  if (!deleted) {
    res.status(404).json({ error: 'Category not found' });
    return;
  }

  res.status(204).end();
}

module.exports = { list, getById, create, update, remove };
