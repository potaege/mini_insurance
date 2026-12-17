SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS order_plan_insureds;
DROP TABLE IF EXISTS order_plans;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS premium_rates;
DROP TABLE IF EXISTS plan_coverages;
DROP TABLE IF EXISTS plans;
DROP TABLE IF EXISTS coverages;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS insurers;
DROP TABLE IF EXISTS insurers_copy;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE insurers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_insurers_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name),
  CONSTRAINT chk_categories_name CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 1 AND 50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE coverages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_coverages_name (name),
  CONSTRAINT chk_coverages_name CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 1 AND 150)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
  KEY idx_orders_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
  CONSTRAINT fk_order_plans_orders FOREIGN KEY (order_id)
    REFERENCES orders (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_order_plans_plans FOREIGN KEY (plan_id)
    REFERENCES plans (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
  CONSTRAINT chk_order_plan_insureds_premium CHECK (premium >= 0),
  CONSTRAINT chk_order_plan_insureds_national_id CHECK (
    national_id REGEXP '^[0-9]{13}$'
  ),
  CONSTRAINT fk_order_plan_insureds_order_plans FOREIGN KEY (order_plan_id)
    REFERENCES order_plans (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
