const coveragesRepository = require('../repositories/coverages');
const withTransaction = require('./withTransaction');

async function runCoverageWrite(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error.code !== 'ER_DUP_ENTRY') {
      throw error;
    }

    const conflict = new Error('Coverage name already exists');
    conflict.code = 'COVERAGE_NAME_CONFLICT';
    throw conflict;
  }
}

function findAll() {
  return coveragesRepository.findAll();
}

function findById(id) {
  return coveragesRepository.findById(id);
}

function create(name) {
  return runCoverageWrite(() =>
    withTransaction((connection) =>
      coveragesRepository.create(name, connection)
    )
  );
}

function updateById(id, name) {
  return runCoverageWrite(() =>
    withTransaction((connection) =>
      coveragesRepository.updateById(id, name, connection)
    )
  );
}

function deleteById(id) {
  return withTransaction((connection) =>
    coveragesRepository.deleteById(id, connection)
  );
}

module.exports = { findAll, findById, create, updateById, deleteById };
