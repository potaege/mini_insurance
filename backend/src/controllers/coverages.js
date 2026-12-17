const coveragesService = require('../services/coverages');
const {
  toCoverageResponse,
  toCoverageListResponse
} = require('../dtos/coverages/response');

async function list(req, res) {
  const coverages = await coveragesService.findAll();
  res.json(toCoverageListResponse(coverages));
}

async function getById(req, res) {
  const coverage = await coveragesService.findById(req.validatedCoverageId);

  if (!coverage) {
    res.status(404).json({ error: 'Coverage not found' });
    return;
  }

  res.json(toCoverageResponse(coverage));
}

async function create(req, res) {
  const coverage = await coveragesService.create(req.validatedCoverage.name);
  res.status(201).json(toCoverageResponse(coverage));
}

async function update(req, res) {
  const coverage = await coveragesService.updateById(
    req.validatedCoverageId,
    req.validatedCoverage.name
  );

  if (!coverage) {
    res.status(404).json({ error: 'Coverage not found' });
    return;
  }

  res.json(toCoverageResponse(coverage));
}

async function remove(req, res) {
  const deleted = await coveragesService.deleteById(req.validatedCoverageId);

  if (!deleted) {
    res.status(404).json({ error: 'Coverage not found' });
    return;
  }

  res.status(204).end();
}

module.exports = { list, getById, create, update, remove };
