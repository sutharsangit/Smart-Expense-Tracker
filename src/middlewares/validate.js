const { AppError } = require('../utils/errors');

/**
 * Higher-order Express validation middleware.
 * Validates request data under 'body', 'query', or 'params' against a set of simple rules.
 * 
 * @param {Object} schema - Validation schema structure
 * @returns {Function} Express middleware function
 */
const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];

    for (const source of ['body', 'query', 'params']) {
      if (!schema[source]) continue;

      for (const [field, rules] of Object.entries(schema[source])) {
        const value = req[source][field];

        // 1. Required Check
        if (rules.required && (value === undefined || value === null || value === '')) {
          errors.push(`Field '${field}' is required.`);
          continue;
        }

        // 2. Type and specific constraints
        if (value !== undefined && value !== null && value !== '') {
          if (rules.type === 'string' && typeof value !== 'string') {
            errors.push(`Field '${field}' must be a string.`);
          }

          if (rules.type === 'number') {
            const parsedNum = Number(value);
            if (isNaN(parsedNum)) {
              errors.push(`Field '${field}' must be a valid number.`);
            } else {
              if (rules.positive && parsedNum <= 0) {
                errors.push(`Field '${field}' must be a positive number.`);
              }
              // Cast string value to a proper JS number type for route handler convenience
              req[source][field] = parsedNum;
            }
          }

          if (rules.type === 'date') {
            const timestamp = Date.parse(value);
            if (isNaN(timestamp)) {
              errors.push(`Field '${field}' must be a valid ISO/date string.`);
            }
          }

          if (rules.type === 'uuid') {
            const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
            if (!uuidRegex.test(value)) {
              errors.push(`Field '${field}' must be a valid UUID.`);
            }
          }
        }
      }
    }

    if (errors.length > 0) {
      return next(new AppError(errors.join(' '), 400));
    }

    next();
  };
};

module.exports = validate;
