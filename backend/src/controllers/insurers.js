const insurersService = require('../services/insurers');
const {
  toInsurerResponse,
  toInsurerListResponse
} = require('../dtos/insurers/response');

async function list(req, res) {
  const insurers = await insurersService.findAll();
  res.json(toInsurerListResponse(insurers));
}

async function getById(req, res) {
  const insurer = await insurersService.findById(req.validatedInsurerId);

  if (!insurer) {
    res.status(404).json({ error: 'Insurer not found' });
    return;
  }

  res.json(toInsurerResponse(insurer));
}

async function create(req, res) {
  const insurer = await insurersService.create(req.validatedInsurer.name);
  res.status(201).json(toInsurerResponse(insurer));
}

async function update(req, res) {
  const insurer = await insurersService.updateById(
    req.validatedInsurerId,
    req.validatedInsurer.name
  );

  if (!insurer) {
    res.status(404).json({ error: 'Insurer not found' });
    return;
  }

  res.json(toInsurerResponse(insurer));
}

async function remove(req, res) {
  const deleted = await insurersService.deleteById(req.validatedInsurerId);

  if (!deleted) {
    res.status(404).json({ error: 'Insurer not found' });
    return;
  }

  res.status(204).end();
}

module.exports = { list, getById, create, update, remove };
