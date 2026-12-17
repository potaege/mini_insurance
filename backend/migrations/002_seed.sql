INSERT INTO insurers (name) VALUES
  ('บริษัทประกันไทยรวม'),
  ('บริษัทประกันสุขใจ');

INSERT INTO categories (name) VALUES
  ('PA'),
  ('ประกันสุขภาพ'),
  ('ประกันอุบัติเหตุ');

INSERT INTO coverages (name) VALUES
  ('เสียชีวิตหรือทุพพลภาพ'),
  ('ค่ารักษาพยาบาล'),
  ('ค่าห้องและค่าอาหาร'),
  ('อุบัติเหตุ');

INSERT INTO plans (name, insurer_id, category_id) VALUES
  (
    'PA คุ้มครองพื้นฐาน',
    (SELECT id FROM insurers WHERE name = 'บริษัทประกันไทยรวม'),
    (SELECT id FROM categories WHERE name = 'PA')
  ),
  (
    'สุขภาพประหยัด',
    (SELECT id FROM insurers WHERE name = 'บริษัทประกันไทยรวม'),
    (SELECT id FROM categories WHERE name = 'ประกันสุขภาพ')
  ),
  (
    'สุขภาพครอบครัว',
    (SELECT id FROM insurers WHERE name = 'บริษัทประกันสุขใจ'),
    (SELECT id FROM categories WHERE name = 'ประกันสุขภาพ')
  );

INSERT INTO plan_coverages (plan_id, coverage_id, sum_insured, limit_type) VALUES
  (
    (SELECT id FROM plans WHERE name = 'PA คุ้มครองพื้นฐาน'),
    (SELECT id FROM coverages WHERE name = 'เสียชีวิตหรือทุพพลภาพ'),
    500000.00,
    'PER_TIME'
  ),
  (
    (SELECT id FROM plans WHERE name = 'PA คุ้มครองพื้นฐาน'),
    (SELECT id FROM coverages WHERE name = 'อุบัติเหตุ'),
    100000.00,
    'PER_TIME'
  ),
  (
    (SELECT id FROM plans WHERE name = 'สุขภาพประหยัด'),
    (SELECT id FROM coverages WHERE name = 'ค่ารักษาพยาบาล'),
    1000000.00,
    'PER_TIME'
  ),
  (
    (SELECT id FROM plans WHERE name = 'สุขภาพประหยัด'),
    (SELECT id FROM coverages WHERE name = 'ค่าห้องและค่าอาหาร'),
    3000.00,
    'PER_DAY'
  ),
  (
    (SELECT id FROM plans WHERE name = 'สุขภาพครอบครัว'),
    (SELECT id FROM coverages WHERE name = 'ค่ารักษาพยาบาล'),
    3000000.00,
    'PER_TIME'
  );

INSERT INTO premium_rates (plan_id, min_age, max_age, premium) VALUES
  ((SELECT id FROM plans WHERE name = 'PA คุ้มครองพื้นฐาน'), 0, 15, 600.00),
  ((SELECT id FROM plans WHERE name = 'PA คุ้มครองพื้นฐาน'), 16, 30, 900.00),
  ((SELECT id FROM plans WHERE name = 'PA คุ้มครองพื้นฐาน'), 31, 60, 1400.00),
  ((SELECT id FROM plans WHERE name = 'สุขภาพประหยัด'), 18, 25, 3200.00),
  ((SELECT id FROM plans WHERE name = 'สุขภาพประหยัด'), 26, 35, 4100.00),
  ((SELECT id FROM plans WHERE name = 'สุขภาพประหยัด'), 36, 60, 5700.00),
  ((SELECT id FROM plans WHERE name = 'สุขภาพครอบครัว'), 18, 25, 5200.00),
  ((SELECT id FROM plans WHERE name = 'สุขภาพครอบครัว'), 26, 35, 6800.00),
  ((SELECT id FROM plans WHERE name = 'สุขภาพครอบครัว'), 36, 60, 9200.00);
