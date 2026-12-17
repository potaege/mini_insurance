const premiumRatesService = require('../services/premiumRates');
const {
  toPremiumRateResponse,
  toPremiumRateListResponse
} = require('../dtos/premiumRates/response');

async function list(req, res) {
  const premiumRates = await premiumRatesService.findAll();
  res.json(toPremiumRateListResponse(premiumRates));
}

async function getById(req, res) {
  const premiumRate = await premiumRatesService.findById(
    req.validatedPremiumRateId
  );

  if (!premiumRate) {
    res.status(404).json({ error: 'Premium rate not found' });
    return;
  }

  res.json(toPremiumRateResponse(premiumRate));
}

async function create(req, res) {
  const premiumRate = await premiumRatesService.create(
    req.validatedPremiumRate
  );
  res.status(201).json(toPremiumRateResponse(premiumRate));
}

async function update(req, res) {
  const premiumRate = await premiumRatesService.updateById(
    req.validatedPremiumRateId,
    req.validatedPremiumRate
  );

  if (!premiumRate) {
    res.status(404).json({ error: 'Premium rate not found' });
    return;
  }

  res.json(toPremiumRateResponse(premiumRate));
}

async function remove(req, res) {
  const deleted = await premiumRatesService.deleteById(
    req.validatedPremiumRateId
  );

  if (!deleted) {
    res.status(404).json({ error: 'Premium rate not found' });
    return;
  }

  res.status(204).end();
}

module.exports = { list, getById, create, update, remove };
