const insurersRepository = require('../repositories/insurers');
const withTransaction = require('./withTransaction');

function findAll() {
  return insurersRepository.findAll();
}

function findById(id) {
  return insurersRepository.findById(id);
}

function create(name) {
  return withTransaction((connection) =>
    insurersRepository.create(name, connection)
  );
}

function updateById(id, name) {
  return withTransaction((connection) =>
    insurersRepository.updateById(id, name, connection)
  );
}

function deleteById(id) {
  return withTransaction((connection) =>
    insurersRepository.deleteById(id, connection)
  );
}

module.exports = { findAll, findById, create, updateById, deleteById };
