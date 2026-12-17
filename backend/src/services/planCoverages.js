const planCoveragesRepository = require('../repositories/planCoverages');
const withTransaction = require('./withTransaction');

async function runWrite(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error.code !== 'ER_DUP_ENTRY') {
      throw error;
    }

    const conflict = new Error('Plan coverage already exists');
    conflict.code = 'PLAN_COVERAGE_CONFLICT';
    throw conflict;
  }
}

function findAll() {
  return planCoveragesRepository.findAll();
}

function findByIds(planId, coverageId) {
  return planCoveragesRepository.findByIds(planId, coverageId);
}

function create(planCoverage) {
  return runWrite(() =>
    withTransaction((connection) =>
      planCoveragesRepository.create(planCoverage, connection)
    )
  );
}

function updateByIds(planId, coverageId, values) {
  return runWrite(() =>
    withTransaction((connection) =>
      planCoveragesRepository.updateByIds(
        planId,
        coverageId,
        values,
        connection
      )
    )
  );
}

function deleteByIds(planId, coverageId) {
  return withTransaction((connection) =>
    planCoveragesRepository.deleteByIds(planId, coverageId, connection)
  );
}

module.exports = { findAll, findByIds, create, updateByIds, deleteByIds };
