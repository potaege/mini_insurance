const assert = require('node:assert/strict');
const { test } = require('node:test');
const { toOrderResponse } = require('../src/dtos/orders/response');

test('masks phone and national ID in order responses', () => {
  const response = toOrderResponse({
    id: 1,
    purchaser_first_name: 'Ada',
    purchaser_last_name: 'Lovelace',
    purchaser_email: 'ada@example.com',
    purchaser_phone: '0812345678',
    shipping_address: 'Bangkok',
    total: '1200.00',
    status: 'OFFERED',
    order_plans: [
      {
        id: 2,
        order_id: 1,
        plan_id: 3,
        plan_name: 'Plan A',
        total: '1200.00',
        insureds: [
          {
            id: 4,
            order_plan_id: 2,
            first_name: 'Ada',
            last_name: 'Lovelace',
            birthday: '2000-01-01',
            premium: '1200.00',
            national_id: '1234567890123',
            created_at: null,
            updated_at: null
          }
        ],
        created_at: null,
        updated_at: null
      }
    ],
    created_at: null,
    updated_at: null
  });

  assert.equal(response.purchaser_phone, 'xxxxxx5678');
  assert.equal(response.order_plans[0].insureds[0].national_id, 'xxxxxxxxxx123');
});
