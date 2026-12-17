const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  toPlanDetailResponse,
  toPlanDetailListResponse,
  toPlanResponse
} = require('../src/dtos/plans/response');

test('keeps the standard plan response unchanged', () => {
  const plan = {
    id: 1,
    name: 'Plan A',
    insurer_id: 2,
    insurer_name: 'Insurer A',
    category_id: 3,
    category_name: 'Health',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z'
  };

  assert.deepEqual(toPlanResponse(plan), plan);
});

test('includes coverage details and age and starting-price summary in plan details', () => {
  const detail = toPlanDetailResponse(
    {
      id: 1,
      name: 'Plan A',
      insurer_id: 2,
      insurer_name: 'Insurer A',
      category_id: 3,
      category_name: 'Health',
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z'
    },
    [
      {
        coverage_id: 4,
        coverage_name: 'Accident',
        sum_insured: '100000.00',
        limit_type: 'PER_TIME'
      }
    ],
    [
      { id: 8, min_age: 30, max_age: 60, premium: '2000.00' },
      { id: 7, min_age: 18, max_age: 29, premium: '1000.00' }
    ]
  );

  assert.deepEqual(detail.coverages, [
    {
      coverage_id: 4,
      coverage_name: 'Accident',
      sum_insured: '100000.00',
      limit_type: 'PER_TIME'
    }
  ]);
  assert.equal(detail.min_age, 18);
  assert.equal(detail.max_age, 60);
  assert.equal(detail.starting_price, '1000.00');
});

test('uses null age and price summary when a plan has no premium rates', () => {
  const detail = toPlanDetailResponse({}, [], []);

  assert.equal(detail.min_age, null);
  assert.equal(detail.max_age, null);
  assert.equal(detail.starting_price, null);
});

test('maps each plan to its own detailed list entry', () => {
  const details = toPlanDetailListResponse(
    [
      { id: 1, name: 'Plan A' },
      { id: 2, name: 'Plan B' }
    ],
    [
      {
        plan_id: 1,
        coverage_id: 3,
        coverage_name: 'Accident',
        sum_insured: '100000.00',
        limit_type: 'PER_TIME'
      }
    ],
    [{ id: 4, plan_id: 1, min_age: 18, max_age: 60, premium: '1000.00' }]
  );

  assert.equal(details.length, 2);
  assert.equal(details[0].coverages[0].coverage_name, 'Accident');
  assert.equal(details[0].starting_price, '1000.00');
  assert.deepEqual(details[1].coverages, []);
  assert.equal(details[1].min_age, null);
});
