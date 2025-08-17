import express from 'express';
import { query, param } from 'express-validator';
import {
  getUserHistory,
  getTransactionDetails,
  getUserActivitySummary
} from '../controllers/historyController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Validation rules
const getUserHistoryValidation = [
  query('userId')
    .optional()
    .isString()
    .withMessage('User ID must be a string'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(['Available', 'Requested', 'Ready for Delivery', 'Delivered', 'Cancelled', 'Expired'])
    .withMessage('Invalid status'),
  query('type')
    .optional()
    .isIn(['provided', 'received'])
    .withMessage('Type must be either "provided" or "received"'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date')
];

const getTransactionDetailsValidation = [
  param('transactionId')
    .isString()
    .withMessage('Transaction ID must be a string')
    .notEmpty()
    .withMessage('Transaction ID is required')
];

const getUserActivitySummaryValidation = [
  query('userId')
    .optional()
    .isString()
    .withMessage('User ID must be a string')
];

// Routes

// Get user's transaction history
// GET /api/history/user?userId=DGU02&page=1&limit=10&status=Delivered&type=provided
router.get('/user', getUserHistoryValidation, validateRequest, getUserHistory);

// Get detailed transaction information with logs
// GET /api/history/transaction/:transactionId
router.get('/transaction/:transactionId', getTransactionDetailsValidation, validateRequest, getTransactionDetails);

// Get user's activity summary
// GET /api/history/summary?userId=DGU02
router.get('/summary', getUserActivitySummaryValidation, validateRequest, getUserActivitySummary);

export default router;
