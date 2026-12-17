const planCoveragesService = require('../services/planCoverages');
const {
  toPlanCoverageResponse,
  toPlanCoverageListResponse
} = require('../dtos/planCoverages/response');

async function list(req, res) {
  const planCoverages = await planCoveragesService.findAll();
  res.json(toPlanCoverageListResponse(planCoverages));
}

async function getByIds(req, res) {
  const { plan_id, coverage_id } = req.validatedPlanCoverageIds;
  const planCoverage = await planCoveragesService.findByIds(plan_id, coverage_id);

  if (!planCoverage) {
    res.status(404).json({ error: 'Plan coverage not found' });
    return;
  }

  res.json(toPlanCoverageResponse(planCoverage));
}

async function create(req, res) {
  const planCoverage = await planCoveragesService.create(
    req.validatedPlanCoverage
  );
  res.status(201).json(toPlanCoverageResponse(planCoverage));
}

async function update(req, res) {
  const { plan_id, coverage_id } = req.validatedPlanCoverageIds;
  const planCoverage = await planCoveragesService.updateByIds(
    plan_id,
    coverage_id,
    req.validatedPlanCoverage
  );

  if (!planCoverage) {
    res.status(404).json({ error: 'Plan coverage not found' });
    return;
  }

  res.json(toPlanCoverageResponse(planCoverage));
}

async function remove(req, res) {
  const { plan_id, coverage_id } = req.validatedPlanCoverageIds;
  const deleted = await planCoveragesService.deleteByIds(plan_id, coverage_id);

  if (!deleted) {
    res.status(404).json({ error: 'Plan coverage not found' });
    return;
  }

  res.status(204).end();
}

module.exports = { list, getByIds, create, update, remove };
