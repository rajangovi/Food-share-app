import express from 'express';
import { body, param, query } from 'express-validator';
import {
  getProfile,
  updateProfile,
  addFood,
  getFoods,
  updateFood,
  deleteFood,
  getRequests,
  getDashboardStats
} from '../controllers/providerController.js';
import { authenticateToken, requireProvider } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Apply authentication and provider check to all routes
router.use(authenticateToken);
router.use(requireProvider);

// Validation rules
const updateProfileValidation = [
  body('name')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('location')
    .optional()
    .isLength({ min: 1, max: 200 })
    .withMessage('Location must be between 1 and 200 characters'),
  body('providerType')
    .optional()
    .isIn(['home', 'hotel'])
    .withMessage('Provider type must be home or hotel'),
  body('businessName')
    .optional()
    .isLength({ max: 150 })
    .withMessage('Business name cannot exceed 150 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

const addFoodValidation = [
  body('name')
    .notEmpty()
    .withMessage('Food name is required')
    .isLength({ max: 100 })
    .withMessage('Food name cannot exceed 100 characters'),
  body('category')
    .isIn([
      'Main Course',
      'Snacks', 
      'Desserts',
      'Beverages',
      'Fruits',
      'Vegetables',
      'Bakery Items',
      'Other'
    ])
    .withMessage('Invalid category'),
  body('quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('availableHours')
    .notEmpty()
    .withMessage('Available hours is required'),
  body('location')
    .notEmpty()
    .withMessage('Location is required')
    .isLength({ max: 200 })
    .withMessage('Location cannot exceed 200 characters'),
  body('pricing')
    .isIn(['free', 'paid'])
    .withMessage('Pricing must be free or paid'),
  body('price')
    .if(body('pricing').equals('paid'))
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('providerType')
    .isIn(['home', 'hotel'])
    .withMessage('Provider type must be home or hotel'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

const updateFoodValidation = [
  param('foodId')
    .isMongoId()
    .withMessage('Invalid food ID'),
  body('name')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Food name must be between 1 and 100 characters'),
  body('category')
    .optional()
    .isIn([
      'Main Course',
      'Snacks',
      'Desserts', 
      'Beverages',
      'Fruits',
      'Vegetables',
      'Bakery Items',
      'Other'
    ])
    .withMessage('Invalid category'),
  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('pricing')
    .optional()
    .isIn(['free', 'paid'])
    .withMessage('Pricing must be free or paid'),
  body('price')
    .if(body('pricing').equals('paid'))
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number')
];

const foodIdValidation = [
  param('foodId')
    .isMongoId()
    .withMessage('Invalid food ID')
];

const getFoodsValidation = [
  query('status')
    .optional()
    .isIn(['Available', 'Requested', 'Completed', 'Expired'])
    .withMessage('Invalid status'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

const getRequestsValidation = [
  query('status')
    .optional()
    .isIn(['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'])
    .withMessage('Invalid status'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

const respondToRequestValidation = [
  param('requestId')
    .isMongoId()
    .withMessage('Invalid request ID'),
  body('action')
    .isIn(['accept', 'reject'])
    .withMessage('Action must be accept or reject'),
  body('pickupDetails')
    .optional()
    .isObject()
    .withMessage('Pickup details must be an object'),
  body('pickupDetails.time')
    .optional()
    .isString()
    .withMessage('Pickup time must be a string'),
  body('pickupDetails.location')
    .optional()
    .isString()
    .withMessage('Pickup location must be a string'),
  body('reason')
    .if(body('action').equals('reject'))
    .optional()
    .isLength({ max: 300 })
    .withMessage('Reason cannot exceed 300 characters')
];

// Routes
router.get('/profile', getProfile);
router.put('/profile', updateProfileValidation, validateRequest, updateProfile);

// Food management
router.post('/foods', addFoodValidation, validateRequest, addFood);
router.get('/foods', getFoodsValidation, validateRequest, getFoods);
router.put('/foods/:foodId', updateFoodValidation, validateRequest, updateFood);
router.delete('/foods/:foodId', foodIdValidation, validateRequest, deleteFood);

// Request management
router.get('/requests', getRequestsValidation, validateRequest, getRequests);
// Note: Request responses now handled through PUT /api/foods/:foodId status updates

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

export default router;
