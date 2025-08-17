import express from 'express';
import { body, param, query } from 'express-validator';
import {
  getProfile,
  updateProfile,
  browseFoods,
  getFoodDetails,
  requestFood,
  getRequests,
  cancelRequest,
  completeRequest,
  rateProvider,
  getDashboardStats
} from '../controllers/receiverController.js';
import { authenticateToken, requireReceiver } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Apply authentication and receiver check to all routes
router.use(authenticateToken);
router.use(requireReceiver);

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
  body('age')
    .optional()
    .isInt({ min: 13, max: 120 })
    .withMessage('Age must be between 13 and 120'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other', 'prefer_not_to_say'])
    .withMessage('Invalid gender'),
  body('dietaryPreferences')
    .optional()
    .isObject()
    .withMessage('Dietary preferences must be an object'),
  body('allergies')
    .optional()
    .isArray()
    .withMessage('Allergies must be an array'),
  body('preferredCategories')
    .optional()
    .isArray()
    .withMessage('Preferred categories must be an array')
];

const browseFoodsValidation = [
  query('category')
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
  query('pricing')
    .optional()
    .isIn(['free', 'paid'])
    .withMessage('Pricing must be free or paid'),
  query('providerType')
    .optional()
    .isIn(['home', 'hotel'])
    .withMessage('Provider type must be home or hotel'),
  query('location')
    .optional()
    .isString()
    .withMessage('Location must be a string'),
  query('search')
    .optional()
    .isString()
    .withMessage('Search must be a string'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'name', 'quantity', 'price'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
];

const foodIdValidation = [
  param('foodId')
    .isMongoId()
    .withMessage('Invalid food ID')
];

const requestFoodValidation = [
  param('foodId')
    .isMongoId()
    .withMessage('Invalid food ID'),
  body('message')
    .optional()
    .isLength({ max: 300 })
    .withMessage('Message cannot exceed 300 characters')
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

const requestIdValidation = [
  param('requestId')
    .isMongoId()
    .withMessage('Invalid request ID')
];

const rateProviderValidation = [
  param('requestId')
    .isMongoId()
    .withMessage('Invalid request ID'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('feedback')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Feedback cannot exceed 500 characters')
];

// Routes
router.get('/profile', getProfile);
router.put('/profile', updateProfileValidation, validateRequest, updateProfile);

// Food browsing
router.get('/foods', browseFoodsValidation, validateRequest, browseFoods);
router.get('/foods/:foodId', foodIdValidation, validateRequest, getFoodDetails);

// Food requests
router.post('/foods/:foodId/request', requestFoodValidation, validateRequest, requestFood);
router.get('/requests', getRequestsValidation, validateRequest, getRequests);
router.put('/requests/:requestId/cancel', requestIdValidation, validateRequest, cancelRequest);
router.put('/requests/:requestId/complete', requestIdValidation, validateRequest, completeRequest);
router.post('/requests/:requestId/rate', rateProviderValidation, validateRequest, rateProvider);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

export default router;
