const ORDER_PLAN_INSURED_COLUMNS = `
  id,
  order_plan_id,
  first_name,
  last_name,
  birthday,
  premium,
  national_id,
  created_at,
  updated_at
`;

async function createMany(orderPlanId, insureds, connection) {
  const placeholders = insureds.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
  const values = insureds.flatMap((insured) => [
    orderPlanId,
    insured.first_name,
    insured.last_name,
    insured.birthday,
    insured.premium,
    insured.national_id
  ]);

  await connection.execute(
    `INSERT INTO order_plan_insureds (
       order_plan_id,
       first_name,
       last_name,
       birthday,
       premium,
       national_id
     ) VALUES ${placeholders}`,
    values
  );

  const [rows] = await connection.execute(
    `SELECT ${ORDER_PLAN_INSURED_COLUMNS}
     FROM order_plan_insureds
     WHERE order_plan_id = ?
     ORDER BY id`,
    [orderPlanId]
  );

  return rows;
}

module.exports = { createMany };
