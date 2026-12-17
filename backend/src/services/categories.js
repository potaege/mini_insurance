const categoriesRepository = require('../repositories/categories');
const withTransaction = require('./withTransaction');

async function runCategoryWrite(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error.code !== 'ER_DUP_ENTRY') {
      throw error;
    }

    const conflict = new Error('Category name already exists');
    conflict.code = 'CATEGORY_NAME_CONFLICT';
    throw conflict;
  }
}

function findAll() {
  return categoriesRepository.findAll();
}

function findById(id) {
  return categoriesRepository.findById(id);
}

function create(name) {
  return runCategoryWrite(() =>
    withTransaction((connection) =>
      categoriesRepository.create(name, connection)
    )
  );
}

function updateById(id, name) {
  return runCategoryWrite(() =>
    withTransaction((connection) =>
      categoriesRepository.updateById(id, name, connection)
    )
  );
}

function deleteById(id) {
  return withTransaction((connection) =>
    categoriesRepository.deleteById(id, connection)
  );
}

module.exports = { findAll, findById, create, updateById, deleteById };
