# Insurance Backend

Node.js and Express backend API with a MySQL connection pool.

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Set the MySQL connection values in `.env`. The file is ignored by Git.
   The initial `.env` contains local development placeholders; update the
   database name and credentials to match your MySQL server.

3. Start the API:

   ```sh
   npm run dev
   ```

   Use `npm start` to run without the development file watcher.

## Endpoints

- `GET /api/health` checks that the API is running.
- `GET /api/health/database` checks that the API can reach MySQL.
- `GET /api/docs` opens the Swagger UI for the API.
- `GET /api/insurers` lists insurers.
- `GET /api/insurers/:id` reads one insurer.
- `POST /api/insurers` creates an insurer with `{ "name": "..." }`.
- `PUT /api/insurers/:id` updates an insurer with `{ "name": "..." }`.
- `DELETE /api/insurers/:id` deletes an insurer.
- `GET /api/categories` lists categories.
- `GET /api/categories/:id` reads one category.
- `POST /api/categories` creates a category with `{ "name": "..." }`.
- `PUT /api/categories/:id` updates a category with `{ "name": "..." }`.
- `DELETE /api/categories/:id` deletes a category.
- `GET /api/plans` lists plans with insurer and category names.
- `GET /api/plans/details` lists detailed plans with coverages and age/starting-price summaries.
- `GET /api/plans/:id` reads one plan with insurer/category names, its coverages, and the plan's age and starting-price summary.
- `POST /api/plans` creates a plan with `{ "name": "...", "insurer_id": 1, "category_id": 1 }`.
- `PUT /api/plans/:id` updates a plan with `{ "name": "...", "insurer_id": 1, "category_id": 1 }`.
- `DELETE /api/plans/:id` deletes a plan.
- `GET /api/coverages` lists coverages.
- `GET /api/coverages/:id` reads one coverage.
- `POST /api/coverages` creates a coverage with `{ "name": "..." }`.
- `PUT /api/coverages/:id` updates a coverage with `{ "name": "..." }`.
- `DELETE /api/coverages/:id` deletes a coverage.
- `GET /api/plan-coverages` lists plan coverages.
- `GET /api/plan-coverages/:planId/:coverageId` reads one plan coverage.
- `POST /api/plan-coverages` creates one with `{ "plan_id": 1, "coverage_id": 1, "sum_insured": 100000.00, "limit_type": "PER_TIME" }`.
- `PUT /api/plan-coverages/:planId/:coverageId` updates `sum_insured` and `limit_type`.
- `DELETE /api/plan-coverages/:planId/:coverageId` deletes one plan coverage.
- `GET /api/premium-rates` lists premium rates with plan names.
- `GET /api/premium-rates/:id` reads one premium rate with its plan name.
- `POST /api/premium-rates` creates a premium rate with `{ "plan_id": 1, "min_age": 18, "max_age": 60, "premium": 1200.50 }`.
- `PUT /api/premium-rates/:id` updates a premium rate.
- `DELETE /api/premium-rates/:id` deletes a premium rate.
- `POST /api/orders` creates an order with purchaser details and an `order_plans` array. Each plan entry includes `plan_id`, `plan_name`, and a non-empty `insureds` array of `{ "first_name": "...", "last_name": "...", "birthday": "2000-01-01", "national_id": "1234567890123" }`. Premiums are looked up by the plan and insured's age; `order_plans.total` is the sum of its insured premiums and `orders.total` is the sum of its plans. `status` is optional and defaults to `OFFERED`.
- `PATCH /api/orders/:id/cancel` changes an order to `CANCELLED`.
- `PATCH /api/orders/:id/complete` marks an order as `PAID`.

Database configuration uses `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`,
`DB_NAME`, and `DB_CONNECTION_LIMIT`. The API expects `insurers` and
`categories`, `plans`, `coverages`, `plan_coverages`, `premium_rates`,
`orders`, `order_plans`, and `order_plan_insureds`
tables in the database selected by `DB_NAME`. Insurer names are trimmed and must contain
between 1 and 100 characters. Category names are trimmed, must contain between
1 and 50 characters, and must be unique. Plan names are trimmed and must
contain between 1 and 100 characters; plan references must point to existing
insurers and categories. Coverage names are trimmed, must contain between 1
and 150 characters, and must be unique. Plan coverage `sum_insured` must be
positive, have at most 10 integer digits and 2 decimal places, and `limit_type`
must be `PER_TIME`, `PER_DAY`, or `null`.
Premium rate ages must be non-negative integers with `max_age >= min_age`;
premium must be positive with at most 10 integer digits and 2 decimal places.
Order purchaser names and email are trimmed. The phone number must fit the
provided `VARCHAR(10)` column and match the table's phone check constraint.
Each order plan must reference an existing plan with exactly one matching
premium rate for each insured's age. Insured names are trimmed, birthdays must
be valid `YYYY-MM-DD` dates, and national IDs must contain exactly 13 digits.
Create, update, and delete service operations use a database transaction. A
service can pass the same connection to multiple repositories so all writes
commit or roll back together. If a write or its follow-up read fails, the
transaction is rolled back. Tables must use InnoDB or another transactional
storage engine.
