# Database Setup

เอกสารนี้อธิบายโครงสร้างฐานข้อมูล MySQL/MariaDB สำหรับระบบ
ใช้กับ `DB_NAME` ที่กำหนดในไฟล์ `.env`

## 1. Requirements

- MySQL 8 หรือ MariaDB 10.4+
- InnoDB
- Character set: `utf8mb4`
- Collation: `utf8mb4_general_ci`
- ตัวเลขเศษสตางค์ใช้ `DECIMAL(12,2)`

ตัวแปรที่ backend ใช้งานอยู่ใน [database.js](/C:/file_comsi/insurance/backend/src/config/database.js):

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=<mysql-user>
DB_PASSWORD=<mysql-password>
DB_NAME=insurance
DB_CONNECTION_LIMIT=10
```

## 2. สร้างฐานข้อมูล

```sql
CREATE DATABASE IF NOT EXISTS insurance
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE insurance;
```

## 3. ตารางข้อมูลหลัก

### 3.1 insurers

เก็บบริษัทประกัน

```sql
CREATE TABLE insurers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_insurers_name (name),
  CONSTRAINT chk_insurers_name CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 1 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

### 3.2 categories

เก็บหมวดหมู่ของแผนประกัน

```sql
CREATE TABLE categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name),
  CONSTRAINT chk_categories_name CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 1 AND 50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

### 3.3 coverages

เก็บรายการความคุ้มครอง

```sql
CREATE TABLE coverages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_coverages_name (name),
  CONSTRAINT chk_coverages_name CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 1 AND 150)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

### 3.4 plans

เก็บแผนประกันและเชื่อมกับบริษัทประกันและหมวดหมู่

```sql
CREATE TABLE plans (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  insurer_id INT UNSIGNED NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_plans_insurer_id (insurer_id),
  KEY idx_plans_category_id (category_id),
  CONSTRAINT chk_plans_name CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 1 AND 100),
  CONSTRAINT fk_plans_insurers FOREIGN KEY (insurer_id)
    REFERENCES insurers (id),
  CONSTRAINT fk_plans_categories FOREIGN KEY (category_id)
    REFERENCES categories (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

### 3.5 plan_coverages

เก็บความคุ้มครองและวงเงินของแต่ละแผน

```sql
CREATE TABLE plan_coverages (
  plan_id INT UNSIGNED NOT NULL,
  coverage_id INT UNSIGNED NOT NULL,
  sum_insured DECIMAL(12,2) NOT NULL,
  limit_type VARCHAR(20) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (plan_id, coverage_id),
  KEY idx_plan_coverages_coverage_id (coverage_id),
  CONSTRAINT chk_plan_coverages_sum CHECK (sum_insured > 0),
  CONSTRAINT chk_plan_coverages_limit CHECK (
    limit_type IS NULL OR limit_type IN ('PER_TIME', 'PER_DAY')
  ),
  CONSTRAINT fk_plan_coverages_plans FOREIGN KEY (plan_id)
    REFERENCES plans (id),
  CONSTRAINT fk_plan_coverages_coverages FOREIGN KEY (coverage_id)
    REFERENCES coverages (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

- `PER_TIME`: วงเงินต่อครั้งหรือต่อปี
- `PER_DAY`: วงเงินต่อวัน
- `NULL`: ไม่ระบุประเภทวงเงิน

### 3.6 premium_rates

เก็บเบี้ยประกันตามช่วงอายุของแผน

```sql
CREATE TABLE premium_rates (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  plan_id INT UNSIGNED NOT NULL,
  min_age INT NOT NULL,
  max_age INT NOT NULL,
  premium DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_premium_rates_plan_age (plan_id, min_age, max_age),
  CONSTRAINT chk_premium_rates_age CHECK (
    min_age >= 0 AND max_age >= min_age
  ),
  CONSTRAINT chk_premium_rates_premium CHECK (premium > 0),
  CONSTRAINT fk_premium_rates_plans FOREIGN KEY (plan_id)
    REFERENCES plans (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

ช่วงอายุควรไม่ทับซ้อนกันสำหรับแผนเดียวกัน และแต่ละผู้เอาประกันต้องพบ
ช่วงอายุได้อย่างน้อย 1 รายการใน `premium_rates`

### 3.7 orders

เก็บผู้สั่งซื้อและข้อมูลออเดอร์

```sql
CREATE TABLE orders (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  purchaser_first_name VARCHAR(100) NOT NULL,
  purchaser_last_name VARCHAR(100) NOT NULL,
  purchaser_email VARCHAR(255) NOT NULL,
  purchaser_phone VARCHAR(10) NOT NULL,
  shipping_address TEXT NOT NULL,
  total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  status ENUM('OFFERED', 'PENDING_PAYMENT', 'PAID', 'CANCELLED')
    NOT NULL DEFAULT 'OFFERED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_orders_status (status),
  CONSTRAINT chk_orders_purchaser_first_name CHECK (
    CHAR_LENGTH(TRIM(purchaser_first_name)) BETWEEN 1 AND 100
  ),
  CONSTRAINT chk_orders_purchaser_last_name CHECK (
    CHAR_LENGTH(TRIM(purchaser_last_name)) BETWEEN 1 AND 100
  ),
  CONSTRAINT chk_orders_purchaser_email CHECK (
    CHAR_LENGTH(TRIM(purchaser_email)) BETWEEN 3 AND 255
  ),
  CONSTRAINT chk_orders_phone CHECK (
    purchaser_phone REGEXP '^\\+?[0-9]{9,15}$'
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

### 3.8 order_plans

เก็บแผนประกันที่อยู่ในออเดอร์

```sql
CREATE TABLE order_plans (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id INT UNSIGNED NOT NULL,
  plan_id INT UNSIGNED NOT NULL,
  plan_name VARCHAR(100) NOT NULL,
  total DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_order_plans_order_id (order_id),
  KEY idx_order_plans_plan_id (plan_id),
  CONSTRAINT chk_order_plans_plan_name CHECK (
    CHAR_LENGTH(TRIM(plan_name)) BETWEEN 1 AND 100
  ),
  CONSTRAINT fk_order_plans_orders FOREIGN KEY (order_id)
    REFERENCES orders (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_order_plans_plans FOREIGN KEY (plan_id)
    REFERENCES plans (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

### 3.9 order_plan_insureds

เก็บผู้เอาประกันและเบี้ยที่คำนวณสำหรับผู้เอาประกันแต่ละคน

```sql
CREATE TABLE order_plan_insureds (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_plan_id INT UNSIGNED NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  birthday DATE NOT NULL,
  premium DECIMAL(12,2) NOT NULL,
  national_id VARCHAR(13) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_order_plan_insureds_order_plan_id (order_plan_id),
  CONSTRAINT chk_order_plan_insureds_first_name CHECK (
    CHAR_LENGTH(TRIM(first_name)) BETWEEN 1 AND 100
  ),
  CONSTRAINT chk_order_plan_insureds_last_name CHECK (
    CHAR_LENGTH(TRIM(last_name)) BETWEEN 1 AND 100
  ),
  CONSTRAINT chk_order_plan_insureds_premium CHECK (premium >= 0),
  CONSTRAINT chk_order_plan_insureds_national_id CHECK (
    national_id REGEXP '^[0-9]{13}$'
  ),
  CONSTRAINT fk_order_plan_insureds_order_plans FOREIGN KEY (order_plan_id)
    REFERENCES order_plans (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
```

## 4. ลำดับการสร้างตาราง

สร้างตามลำดับนี้เพื่อให้ foreign key พร้อมใช้งาน:

1. `insurers`
2. `categories`
3. `coverages`
4. `plans`
5. `plan_coverages`
6. `premium_rates`
7. `orders`
8. `order_plans`
9. `order_plan_insureds`

ห้ามสร้างตาราง `insurers_copy` เพราะ API และ migration ไม่ใช้งานตารางนี้

## 5. ความสัมพันธ์

```text
insurers ──< plans >── categories
                 │
                 ├──< plan_coverages >── coverages
                 │
                 ├──< premium_rates
                 │
                 └──< order_plans <── orders
                                  │
                                  └──< order_plan_insureds
```

- ลบ `insurers`, `categories`, `plans`, `coverages` ที่ถูกอ้างอิง: ถูกปฏิเสธ
- ลบ `orders`: `order_plans` และ `order_plan_insureds` ถูกลบตาม
- ลบ `order_plans`: `order_plan_insureds` ถูกลบตาม

## 6. ตัวแปรและข้อจำกัดสำคัญ

| ตาราง | Column | รูปแบบ |
|---|---|---|
| categories, coverages | name | ต้องไม่ว่างและห้ามซ้ำ |
| plans | name | 1-100 ตัวอักษร |
| plan_coverages | sum_insured | มากกว่า 0, `DECIMAL(12,2)` |
| plan_coverages | limit_type | `PER_TIME`, `PER_DAY`, หรือ `NULL` |
| premium_rates | min_age, max_age | จำนวนเต็มและไม่ติดลบ; `max_age >= min_age` |
| premium_rates | premium | มากกว่า 0, `DECIMAL(12,2)` |
| orders | purchaser_phone | สูงสุด 10 ตัวอักษรและตรงรูปแบบที่ backend รับ |
| orders | status | `OFFERED`, `PENDING_PAYMENT`, `PAID`, `CANCELLED` |
| order_plan_insureds | birthday | `YYYY-MM-DD` |
| order_plan_insureds | national_id | ตัวเลขไทยหรือ ASCII จำนวน 13 หลัก |

การตรวจข้อมูลรูปแบบอีเมลและวันที่ควรทำทั้งใน API และ database หากรองรับ
MariaDB หรือ MySQL เวอร์ชันที่เปิดใช้งานจะกำหนดได้

## 7. Seed Data

Seed data ไม่ควรอยู่ใน migration สร้าง schema เดียว ผู้ดูแลระบบควรแยกไว้เป็นไฟล์
หรือ process ของ seed แต่ละ environment

ข้อมูลที่ต้องเตรียมก่อน seed:

### 7.1 ข้อมูลหลัก

- รายชื่อ insurers
- รายชื่อ categories
- รายชื่อ coverages
- รายชื่อ plans พร้อม insurer และ category ที่มีอยู่
- รายการ `plan_coverages` สำหรับแผน
- ช่วงอายุและเบี้ยใน `premium_rates`

### 7.2 เงื่อนไขข้อมูล seed

- ชื่อ category และ coverage ต้องไม่ซ้ำ
- Plan ต้องอ้างอิง insurer และ category ที่มีอยู่จริง
- Plan coverage ต้องอ้างอิง plan และ coverage ที่มีอยู่จริง
- แต่ละ pair ของ `(plan_id, coverage_id)` ต้องมีเพียงหนึ่งแถว
- Premium rate ต้องอ้างอิง plan ที่มีอยู่จริง
- ช่วงอายุของ premium rate ต้องไม่ทับกันในแผนเดียวกัน
- ต้องครอบคลุมช่วงอายุที่อนุญาตให้ขายแผน
- ข้อมูล seed สำหรับ production ใช้ข้อมูลจริงที่ได้รับอนุมัติ
- ข้อมูลสำหรับ development/test ใช้ข้อมูลจำลองและควรระบุชัดเจน

### 7.3 ตัวอย่างคำถามที่ควรตอบก่อนสร้าง seed

- ต้องการ insurance categories และ insurers ชื่อใด
- แผนประกันแต่ละแผนมีบริษัทและหมวดหมู่ใด
- แผนมีความคุ้มครองใดบ้าง พร้อมวงเงินและชนิดวงเงิน
- มีช่วงอายุใดบ้างสำหรับแต่ละแผน
- เบี้ยประกันสำหรับแต่ละช่วงอายุเท่าใด
- ต้องใช้ข้อมูลเดียวกันใน development, test และ production หรือไม่

## 8. Transaction

การเพิ่ม, แก้ไข หรือลบข้อมูลที่กระทบหลายตารางต้องใช้ transaction เสมอ

ตัวอย่างลำดับการทำงาน:

1. Begin transaction
2. เขียนข้อมูลหลัก
3. เขียนข้อมูลย่อยหรือ foreign key ที่อ้างอิงข้อมูลหลัก
4. Commit เมื่อทุกขั้นสำเร็จ
5. Rollback เมื่อเกิดข้อผิดพลาด

ทุกตารางที่เกี่ยวข้องต้องเป็น InnoDB

## 9. ตรวจสอบฐานข้อมูล

ตรวจสอบ engine และจำนวนตาราง:

```sql
SHOW TABLE STATUS WHERE Engine = 'InnoDB';

SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = DATABASE();
```

ตรวจสอบ foreign key:

```sql
SELECT TABLE_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = DATABASE()
  AND REFERENCED_TABLE_NAME IS NOT NULL;
```
