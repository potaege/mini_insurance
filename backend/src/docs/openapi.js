function jsonResponse(description, schema) {
  return {
    description,
    content: {
      'application/json': { schema }
    }
  };
}

function errorResponse(description) {
  return jsonResponse(description, { $ref: '#/components/schemas/Error' });
}

function requestBody(schema) {
  return {
    required: true,
    content: {
      'application/json': { schema }
    }
  };
}

const idParameter = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer', minimum: 1, maximum: 2147483647 }
};

function crudPaths(basePath, tag, name, entitySchema, requestSchema) {
  const entityRef = { $ref: `#/components/schemas/${entitySchema}` };
  const requestRef = { $ref: `#/components/schemas/${requestSchema}` };
  const singularName = name.replace(/ies$/, 'y').replace(/s$/, '');

  return {
    [basePath]: {
      get: {
        tags: [tag],
        summary: `List ${name}`,
        responses: {
          200: jsonResponse('List returned', {
            type: 'array',
            items: entityRef
          }),
          500: errorResponse('Server error')
        }
      },
      post: {
        tags: [tag],
        summary: `Create ${singularName}`,
        requestBody: requestBody(requestRef),
        responses: {
          201: jsonResponse('Created', entityRef),
          400: errorResponse('Invalid request'),
          409: errorResponse('Conflict'),
          500: errorResponse('Server error')
        }
      }
    },
    [`${basePath}/{id}`]: {
      parameters: [idParameter],
      get: {
        tags: [tag],
        summary: `Get ${singularName} by ID`,
        responses: {
          200: jsonResponse('Record returned', entityRef),
          400: errorResponse('Invalid ID'),
          404: errorResponse('Record not found'),
          500: errorResponse('Server error')
        }
      },
      put: {
        tags: [tag],
        summary: `Update ${singularName}`,
        requestBody: requestBody(requestRef),
        responses: {
          200: jsonResponse('Updated', entityRef),
          400: errorResponse('Invalid request'),
          404: errorResponse('Record not found'),
          409: errorResponse('Conflict'),
          500: errorResponse('Server error')
        }
      },
      delete: {
        tags: [tag],
        summary: `Delete ${singularName}`,
        responses: {
          204: { description: 'Deleted' },
          400: errorResponse('Invalid ID'),
          404: errorResponse('Record not found'),
          409: errorResponse('Record is referenced'),
          500: errorResponse('Server error')
        }
      }
    }
  };
}

const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Insurance Backend API',
    version: '1.0.0',
    description: 'API documentation for the insurance backend.'
  },
  servers: [{ url: '/' }],
  tags: [
    { name: 'Health' },
    { name: 'Insurers' },
    { name: 'Categories' },
    { name: 'Plans' },
    { name: 'Coverages' },
    { name: 'Plan coverages' },
    { name: 'Premium rates' },
    { name: 'Orders' }
  ],
  paths: {
    ...crudPaths(
      '/api/insurers',
      'Insurers',
      'insurers',
      'Insurer',
      'Name100Request'
    ),
    ...crudPaths(
      '/api/categories',
      'Categories',
      'categories',
      'Category',
      'Name50Request'
    ),
    ...crudPaths(
      '/api/coverages',
      'Coverages',
      'coverages',
      'Coverage',
      'Name150Request'
    ),
    ...crudPaths('/api/plans', 'Plans', 'plans', 'Plan', 'PlanRequest'),
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Check API health',
        responses: {
          200: jsonResponse('API is running', {
            type: 'object',
            properties: { status: { type: 'string', example: 'ok' } }
          })
        }
      }
    },
    '/api/health/database': {
      get: {
        tags: ['Health'],
        summary: 'Check database connection',
        responses: {
          200: jsonResponse('Database is connected', {
            type: 'object',
            properties: {
              status: { type: 'string', example: 'ok' },
              database: { type: 'string', example: 'connected' }
            }
          }),
          500: errorResponse('Database connection failed')
        }
      }
    },
    '/api/plans/details': {
      get: {
        tags: ['Plans'],
        summary: 'List detailed plans',
        responses: {
          200: jsonResponse('Detailed plans returned', {
            type: 'array',
            items: { $ref: '#/components/schemas/PlanDetail' }
          }),
          500: errorResponse('Server error')
        }
      }
    },
    '/api/plans/{id}': {
      parameters: [idParameter],
      get: {
        tags: ['Plans'],
        summary: 'Get detailed plan by ID',
        responses: {
          200: jsonResponse('Detailed plan returned', {
            $ref: '#/components/schemas/PlanDetail'
          }),
          400: errorResponse('Invalid ID'),
          404: errorResponse('Plan not found'),
          500: errorResponse('Server error')
        }
      },
      put: {
        tags: ['Plans'],
        summary: 'Update plan',
        requestBody: requestBody({
          $ref: '#/components/schemas/PlanRequest'
        }),
        responses: {
          200: jsonResponse('Updated', { $ref: '#/components/schemas/Plan' }),
          400: errorResponse('Invalid request'),
          404: errorResponse('Plan not found'),
          500: errorResponse('Server error')
        }
      },
      delete: {
        tags: ['Plans'],
        summary: 'Delete plan',
        responses: {
          204: { description: 'Deleted' },
          400: errorResponse('Invalid ID'),
          404: errorResponse('Plan not found'),
          409: errorResponse('Record is referenced'),
          500: errorResponse('Server error')
        }
      }
    },
    '/api/plan-coverages': {
      get: {
        tags: ['Plan coverages'],
        summary: 'List plan coverages',
        responses: {
          200: jsonResponse('Plan coverages returned', {
            type: 'array',
            items: { $ref: '#/components/schemas/PlanCoverage' }
          }),
          500: errorResponse('Server error')
        }
      },
      post: {
        tags: ['Plan coverages'],
        summary: 'Create plan coverage',
        requestBody: requestBody({
          $ref: '#/components/schemas/PlanCoverageCreateRequest'
        }),
        responses: {
          201: jsonResponse('Created', {
            $ref: '#/components/schemas/PlanCoverage'
          }),
          400: errorResponse('Invalid request'),
          409: errorResponse('Plan coverage already exists'),
          500: errorResponse('Server error')
        }
      }
    },
    '/api/plan-coverages/{planId}/{coverageId}': {
      parameters: [
        {
          name: 'planId',
          in: 'path',
          required: true,
          schema: { type: 'integer', minimum: 1 }
        },
        {
          name: 'coverageId',
          in: 'path',
          required: true,
          schema: { type: 'integer', minimum: 1 }
        }
      ],
      get: {
        tags: ['Plan coverages'],
        summary: 'Get plan coverage',
        responses: {
          200: jsonResponse('Plan coverage returned', {
            $ref: '#/components/schemas/PlanCoverage'
          }),
          400: errorResponse('Invalid IDs'),
          404: errorResponse('Plan coverage not found'),
          500: errorResponse('Server error')
        }
      },
      put: {
        tags: ['Plan coverages'],
        summary: 'Update plan coverage',
        requestBody: requestBody({
          $ref: '#/components/schemas/PlanCoverageUpdateRequest'
        }),
        responses: {
          200: jsonResponse('Updated', {
            $ref: '#/components/schemas/PlanCoverage'
          }),
          400: errorResponse('Invalid request'),
          404: errorResponse('Plan coverage not found'),
          500: errorResponse('Server error')
        }
      },
      delete: {
        tags: ['Plan coverages'],
        summary: 'Delete plan coverage',
        responses: {
          204: { description: 'Deleted' },
          400: errorResponse('Invalid IDs'),
          404: errorResponse('Plan coverage not found'),
          500: errorResponse('Server error')
        }
      }
    },
    ...crudPaths(
      '/api/premium-rates',
      'Premium rates',
      'premium rates',
      'PremiumRate',
      'PremiumRateRequest'
    ),
    '/api/orders': {
      post: {
        tags: ['Orders'],
        summary: 'Create an order with plans and insured people',
        description:
          'Premiums are selected by plan and completed age. The order and plan totals are calculated by the server.',
        requestBody: requestBody({
          $ref: '#/components/schemas/OrderCreateRequest'
        }),
        responses: {
          201: jsonResponse('Order created', {
            $ref: '#/components/schemas/Order'
          }),
          400: errorResponse('Invalid request or no matching premium rate'),
          409: errorResponse('Multiple premium rates match the insured age'),
          500: errorResponse('Server error')
        }
      }
    },
    '/api/orders/{id}/cancel': {
      parameters: [idParameter],
      patch: {
        tags: ['Orders'],
        summary: 'Cancel an order',
        responses: {
          200: jsonResponse('Order cancelled', {
            $ref: '#/components/schemas/OrderStatus'
          }),
          400: errorResponse('Invalid order ID'),
          404: errorResponse('Order not found'),
          409: errorResponse('Order status cannot be changed'),
          500: errorResponse('Server error')
        }
      }
    },
    '/api/orders/{id}/complete': {
      parameters: [idParameter],
      patch: {
        tags: ['Orders'],
        summary: 'Complete an order (set status to PAID)',
        responses: {
          200: jsonResponse('Order marked as paid', {
            $ref: '#/components/schemas/OrderStatus'
          }),
          400: errorResponse('Invalid order ID'),
          404: errorResponse('Order not found'),
          409: errorResponse('Order status cannot be changed'),
          500: errorResponse('Server error')
        }
      }
    }
  },
  components: {
    schemas: {
      Error: {
        type: 'object',
        properties: { error: { type: 'string' } },
        required: ['error']
      },
      Timestamp: { type: 'string', format: 'date-time' },
      DecimalResponse: {
        type: 'string',
        pattern: '^\\d+(\\.\\d{1,2})?$',
        example: '1200.00'
      },
      Insurer: {
        type: 'object',
        required: ['id', 'name', 'created_at', 'updated_at'],
        properties: {
          id: { type: 'integer' },
          name: { type: 'string', maxLength: 100 },
          created_at: { $ref: '#/components/schemas/Timestamp' },
          updated_at: { $ref: '#/components/schemas/Timestamp' }
        }
      },
      Category: {
        type: 'object',
        required: ['id', 'name', 'created_at', 'updated_at'],
        properties: {
          id: { type: 'integer' },
          name: { type: 'string', maxLength: 50 },
          created_at: { $ref: '#/components/schemas/Timestamp' },
          updated_at: { $ref: '#/components/schemas/Timestamp' }
        }
      },
      Coverage: {
        type: 'object',
        required: ['id', 'name', 'created_at', 'updated_at'],
        properties: {
          id: { type: 'integer' },
          name: { type: 'string', maxLength: 150 },
          created_at: { $ref: '#/components/schemas/Timestamp' },
          updated_at: { $ref: '#/components/schemas/Timestamp' }
        }
      },
      Plan: {
        type: 'object',
        required: [
          'id',
          'name',
          'insurer_id',
          'insurer_name',
          'category_id',
          'category_name',
          'created_at',
          'updated_at'
        ],
        properties: {
          id: { type: 'integer' },
          name: { type: 'string', maxLength: 100 },
          insurer_id: { type: 'integer' },
          insurer_name: { type: 'string' },
          category_id: { type: 'integer' },
          category_name: { type: 'string' },
          created_at: { $ref: '#/components/schemas/Timestamp' },
          updated_at: { $ref: '#/components/schemas/Timestamp' }
        }
      },
      PlanDetail: {
        allOf: [
          { $ref: '#/components/schemas/Plan' },
          {
            type: 'object',
            required: [
              'coverages',
              'min_age',
              'max_age',
              'starting_price'
            ],
            properties: {
              coverages: {
                type: 'array',
                items: { $ref: '#/components/schemas/PlanCoverageItem' }
              },
              min_age: { type: 'integer', nullable: true },
              max_age: { type: 'integer', nullable: true },
              starting_price: {
                type: 'string',
                pattern: '^\\d+(\\.\\d{1,2})?$',
                nullable: true
              }
            }
          }
        ]
      },
      PlanCoverageItem: {
        type: 'object',
        required: ['coverage_id', 'coverage_name', 'sum_insured', 'limit_type'],
        properties: {
          coverage_id: { type: 'integer' },
          coverage_name: { type: 'string' },
          sum_insured: { $ref: '#/components/schemas/DecimalResponse' },
          limit_type: {
            type: 'string',
            enum: ['PER_TIME', 'PER_DAY'],
            nullable: true
          }
        }
      },
      PlanCoverage: {
        allOf: [
          {
            type: 'object',
            required: [
              'plan_id',
              'plan_name',
              'coverage_id',
              'coverage_name',
              'sum_insured',
              'limit_type',
              'created_at',
              'updated_at'
            ],
            properties: {
              plan_id: { type: 'integer' },
              plan_name: { type: 'string' },
              coverage_id: { type: 'integer' },
              coverage_name: { type: 'string' },
              sum_insured: { $ref: '#/components/schemas/DecimalResponse' },
              limit_type: {
                type: 'string',
                enum: ['PER_TIME', 'PER_DAY'],
                nullable: true
              },
              created_at: { $ref: '#/components/schemas/Timestamp' },
              updated_at: { $ref: '#/components/schemas/Timestamp' }
            }
          }
        ]
      },
      PremiumRate: {
        type: 'object',
        required: [
          'id',
          'plan_id',
          'plan_name',
          'min_age',
          'max_age',
          'premium',
          'created_at',
          'updated_at'
        ],
        properties: {
          id: { type: 'integer' },
          plan_id: { type: 'integer' },
          plan_name: { type: 'string' },
          min_age: { type: 'integer', minimum: 0 },
          max_age: { type: 'integer', minimum: 0 },
          premium: { $ref: '#/components/schemas/DecimalResponse' },
          created_at: { $ref: '#/components/schemas/Timestamp' },
          updated_at: { $ref: '#/components/schemas/Timestamp' }
        }
      },
      Name100Request: {
        type: 'object',
        required: ['name'],
        properties: { name: { type: 'string', minLength: 1, maxLength: 100 } }
      },
      Name50Request: {
        type: 'object',
        required: ['name'],
        properties: { name: { type: 'string', minLength: 1, maxLength: 50 } }
      },
      Name150Request: {
        type: 'object',
        required: ['name'],
        properties: { name: { type: 'string', minLength: 1, maxLength: 150 } }
      },
      PlanRequest: {
        type: 'object',
        required: ['name', 'insurer_id', 'category_id'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 100 },
          insurer_id: { type: 'integer', minimum: 1 },
          category_id: { type: 'integer', minimum: 1 }
        }
      },
      PlanCoverageCreateRequest: {
        type: 'object',
        required: ['plan_id', 'coverage_id', 'sum_insured', 'limit_type'],
        properties: {
          plan_id: { type: 'integer', minimum: 1 },
          coverage_id: { type: 'integer', minimum: 1 },
          sum_insured: { type: 'number', minimum: 0, exclusiveMinimum: true },
          limit_type: {
            type: 'string',
            enum: ['PER_TIME', 'PER_DAY'],
            nullable: true
          }
        }
      },
      PlanCoverageUpdateRequest: {
        type: 'object',
        required: ['sum_insured', 'limit_type'],
        properties: {
          sum_insured: { type: 'number', minimum: 0, exclusiveMinimum: true },
          limit_type: {
            type: 'string',
            enum: ['PER_TIME', 'PER_DAY'],
            nullable: true
          }
        }
      },
      PremiumRateRequest: {
        type: 'object',
        required: ['plan_id', 'min_age', 'max_age', 'premium'],
        properties: {
          plan_id: { type: 'integer', minimum: 1 },
          min_age: { type: 'integer', minimum: 0 },
          max_age: { type: 'integer', minimum: 0 },
          premium: { type: 'number', minimum: 0, exclusiveMinimum: true }
        }
      },
      InsuredCreateRequest: {
        type: 'object',
        required: [
          'first_name',
          'last_name',
          'birthday',
          'national_id'
        ],
        properties: {
          first_name: { type: 'string', minLength: 1, maxLength: 100 },
          last_name: { type: 'string', minLength: 1, maxLength: 100 },
          birthday: { type: 'string', format: 'date' },
          national_id: { type: 'string', pattern: '^\\d{13}$' }
        }
      },
      OrderPlanCreateRequest: {
        type: 'object',
        required: ['plan_id', 'plan_name', 'insureds'],
        properties: {
          plan_id: { type: 'integer', minimum: 1 },
          plan_name: { type: 'string', minLength: 1, maxLength: 100 },
          insureds: {
            type: 'array',
            minItems: 1,
            items: { $ref: '#/components/schemas/InsuredCreateRequest' }
          }
        }
      },
      OrderCreateRequest: {
        type: 'object',
        required: [
          'purchaser_first_name',
          'purchaser_last_name',
          'purchaser_email',
          'purchaser_phone',
          'shipping_address',
          'order_plans'
        ],
        properties: {
          purchaser_first_name: {
            type: 'string',
            minLength: 1,
            maxLength: 100
          },
          purchaser_last_name: {
            type: 'string',
            minLength: 1,
            maxLength: 100
          },
          purchaser_email: {
            type: 'string',
            format: 'email',
            maxLength: 255
          },
          purchaser_phone: {
            type: 'string',
            maxLength: 10,
            pattern: '^\\+?[0-9]{9,15}$'
          },
          shipping_address: { type: 'string', minLength: 1 },
          status: {
            type: 'string',
            enum: ['OFFERED', 'PENDING_PAYMENT', 'PAID', 'CANCELLED'],
            default: 'OFFERED'
          },
          order_plans: {
            type: 'array',
            minItems: 1,
            items: { $ref: '#/components/schemas/OrderPlanCreateRequest' }
          }
        }
      },
      OrderInsured: {
        type: 'object',
        required: [
          'id',
          'order_plan_id',
          'first_name',
          'last_name',
          'birthday',
          'premium',
          'national_id',
          'created_at',
          'updated_at'
        ],
        properties: {
          id: { type: 'integer' },
          order_plan_id: { type: 'integer' },
          first_name: { type: 'string' },
          last_name: { type: 'string' },
          birthday: { type: 'string', format: 'date' },
          premium: { $ref: '#/components/schemas/DecimalResponse' },
          national_id: { type: 'string', pattern: '^x*\\d{3}$' },
          created_at: { $ref: '#/components/schemas/Timestamp' },
          updated_at: { $ref: '#/components/schemas/Timestamp' }
        }
      },
      OrderPlan: {
        type: 'object',
        required: [
          'id',
          'order_id',
          'plan_id',
          'plan_name',
          'total',
          'insureds',
          'created_at',
          'updated_at'
        ],
        properties: {
          id: { type: 'integer' },
          order_id: { type: 'integer' },
          plan_id: { type: 'integer' },
          plan_name: { type: 'string' },
          total: { $ref: '#/components/schemas/DecimalResponse' },
          insureds: {
            type: 'array',
            items: { $ref: '#/components/schemas/OrderInsured' }
          },
          created_at: { $ref: '#/components/schemas/Timestamp' },
          updated_at: { $ref: '#/components/schemas/Timestamp' }
        }
      },
      Order: {
        type: 'object',
        required: [
          'id',
          'purchaser_first_name',
          'purchaser_last_name',
          'purchaser_email',
          'purchaser_phone',
          'shipping_address',
          'total',
          'status',
          'order_plans',
          'created_at',
          'updated_at'
        ],
        properties: {
          id: { type: 'integer' },
          purchaser_first_name: { type: 'string' },
          purchaser_last_name: { type: 'string' },
          purchaser_email: { type: 'string', format: 'email' },
          purchaser_phone: { type: 'string', example: 'xxxxxx5678' },
          shipping_address: { type: 'string' },
          total: { $ref: '#/components/schemas/DecimalResponse' },
          status: {
            type: 'string',
            enum: ['OFFERED', 'PENDING_PAYMENT', 'PAID', 'CANCELLED']
          },
          order_plans: {
            type: 'array',
            items: { $ref: '#/components/schemas/OrderPlan' }
          },
          created_at: { $ref: '#/components/schemas/Timestamp' },
          updated_at: { $ref: '#/components/schemas/Timestamp' }
        }
      },
      OrderStatus: {
        type: 'object',
        required: ['id', 'status', 'updated_at'],
        properties: {
          id: { type: 'integer' },
          status: {
            type: 'string',
            enum: ['CANCELLED', 'PAID']
          },
          updated_at: { $ref: '#/components/schemas/Timestamp' }
        }
      }
    }
  }
};

module.exports = openapi;
