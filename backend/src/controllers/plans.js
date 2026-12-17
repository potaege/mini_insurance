const plansService = require('../services/plans');
const {
  toPlanResponse,
  toPlanListResponse,
  toPlanDetailResponse,
  toPlanDetailListResponse
} = require('../dtos/plans/response');

async function list(req, res) {
  const plans = await plansService.findAll();
  res.json(toPlanListResponse(plans));
}

async function listDetails(req, res) {
  const planDetails = await plansService.findAllDetails();
  res.json(
    toPlanDetailListResponse(
      planDetails.plans,
      planDetails.planCoverages,
      planDetails.premiumRates
    )
  );
}

async function getById(req, res) {
  const planDetail = await plansService.findDetailById(req.validatedPlanId);

  if (!planDetail) {
    res.status(404).json({ error: 'Plan not found' });
    return;
  }

  res.json(
    toPlanDetailResponse(
      planDetail.plan,
      planDetail.planCoverages,
      planDetail.premiumRates
    )
  );
}

async function create(req, res) {
  const plan = await plansService.create(req.validatedPlan);
  res.status(201).json(toPlanResponse(plan));
}

async function update(req, res) {
  const plan = await plansService.updateById(
    req.validatedPlanId,
    req.validatedPlan
  );

  if (!plan) {
    res.status(404).json({ error: 'Plan not found' });
    return;
  }

  res.json(toPlanResponse(plan));
}

async function remove(req, res) {
  const deleted = await plansService.deleteById(req.validatedPlanId);

  if (!deleted) {
    res.status(404).json({ error: 'Plan not found' });
    return;
  }

  res.status(204).end();
}

module.exports = { list, listDetails, getById, create, update, remove };
