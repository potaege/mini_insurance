const premiumRatesRepository = require('../repositories/premiumRates');
const withTransaction = require('./withTransaction');

function findAll() {
  return premiumRatesRepository.findAll();
}

function findById(id) {
  return premiumRatesRepository.findById(id);
}

function create(premiumRate) {
  return withTransaction((connection) =>
    premiumRatesRepository.create(premiumRate, connection)
  );
}

function updateById(id, premiumRate) {
  return withTransaction((connection) =>
    premiumRatesRepository.updateById(id, premiumRate, connection)
  );
}

function deleteById(id) {
  return withTransaction((connection) =>
    premiumRatesRepository.deleteById(id, connection)
  );
}

module.exports = { findAll, findById, create, updateById, deleteById };
