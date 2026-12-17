const express = require('express');
const { pool } = require('./config/database');
const insurersRoutes = require('./routes/insurers');
const categoriesRoutes = require('./routes/categories');
const plansRoutes = require('./routes/plans');
const coveragesRoutes = require('./routes/coverages');
const planCoveragesRoutes = require('./routes/planCoverages');
const premiumRatesRoutes = require('./routes/premiumRates');
const ordersRoutes = require('./routes/orders');
const swaggerUi = require('swagger-ui-express');
const openapiDocument = require('./docs/openapi');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/health/database', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));
app.use('/api/insurers', insurersRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/coverages', coveragesRoutes);
app.use('/api/plan-coverages', planCoveragesRoutes);
app.use('/api/premium-rates', premiumRatesRoutes);
app.use('/api/orders', ordersRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;
