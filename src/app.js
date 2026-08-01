const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const expenseRoutes = require('./routes/expenseRoutes');
const errorHandler = require('./middlewares/errorHandler');
const { AppError } = require('./utils/errors');

const app = express();

// Load OpenAPI / Swagger UI configuration
const swaggerDocument = YAML.load(path.join(__dirname, 'swagger.yaml'));

// Middlewares
app.use(express.json());

// Mount Swagger docs UI (optional bonus)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Mount main features routes
app.use('/expenses', expenseRoutes);

// Catch-all pathless middleware for unhandled endpoints
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server.`, 404));
});

// Centralized error handler
app.use(errorHandler);

module.exports = app;
