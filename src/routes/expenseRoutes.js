const express = require('express');
const path = require('path');
const crypto = require('crypto');
const FileStorage = require('../utils/fileStorage');
const validate = require('../middlewares/validate');
const { AppError } = require('../utils/errors');

const router = express.Router();

// Select database file dynamically based on the environment (prevents tests from wiping dev data)
const dbFilename = process.env.NODE_ENV === 'test' ? 'database.test.json' : 'database.json';
const DB_FILE_PATH = path.join(__dirname, '..', 'config', dbFilename);

// --- Request Validation Schemas ---
const addExpenseSchema = {
  body: {
    title: { required: true, type: 'string' },
    amount: { required: true, type: 'number', positive: true },
    category: { required: true, type: 'string' },
    date: { required: true, type: 'date' },
  },
};

const getExpensesSchema = {
  query: {
    category: { required: false, type: 'string' },
  },
};

const deleteExpenseSchema = {
  params: {
    id: { required: true, type: 'uuid' },
  },
};

// --- Route Handlers ---

/**
 * POST /expenses
 * Add a new expense.
 */
router.post(
  '/',
  validate(addExpenseSchema),
  async (req, res, next) => {
    try {
      const { title, amount, category, date } = req.body;
      const expenses = await FileStorage.read(DB_FILE_PATH);

      const newExpense = {
        id: crypto.randomUUID(),
        title: title.trim(),
        amount: Number(amount),
        category: category.trim(),
        date: new Date(date).toISOString().split('T')[0], // Normalize to YYYY-MM-DD
      };

      expenses.push(newExpense);
      await FileStorage.write(DB_FILE_PATH, expenses);

      return res.status(201).json({
        status: 'success',
        data: newExpense,
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * GET /expenses
 * View all expenses (optionally filter by category query param).
 */
router.get(
  '/',
  validate(getExpensesSchema),
  async (req, res, next) => {
    try {
      const { category } = req.query;
      let expenses = await FileStorage.read(DB_FILE_PATH);

      if (category) {
        const normalizedFilter = category.trim().toLowerCase();
        expenses = expenses.filter(
          (exp) => exp.category && exp.category.trim().toLowerCase() === normalizedFilter
        );
      }

      return res.status(200).json({
        status: 'success',
        results: expenses.length,
        data: expenses,
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * GET /expenses/total
 * Calculate total expense sum (overall and optionally filter by category).
 */
router.get(
  '/total',
  validate(getExpensesSchema),
  async (req, res, next) => {
    try {
      const { category } = req.query;
      let expenses = await FileStorage.read(DB_FILE_PATH);

      if (category) {
        const normalizedFilter = category.trim().toLowerCase();
        expenses = expenses.filter(
          (exp) => exp.category && exp.category.trim().toLowerCase() === normalizedFilter
        );
      }

      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const roundedTotal = Number(total.toFixed(2));

      return res.status(200).json({
        status: 'success',
        data: {
          total: roundedTotal,
          category: category || 'all',
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

/**
 * DELETE /expenses/:id
 * Delete an expense by ID.
 */
router.delete(
  '/:id',
  validate(deleteExpenseSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const expenses = await FileStorage.read(DB_FILE_PATH);

      const expenseIndex = expenses.findIndex((exp) => exp.id === id);
      if (expenseIndex === -1) {
        throw new AppError(`Expense with ID '${id}' not found.`, 404);
      }

      expenses.splice(expenseIndex, 1);
      await FileStorage.write(DB_FILE_PATH, expenses);

      return res.status(200).json({
        status: 'success',
        message: 'Expense deleted successfully.',
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
