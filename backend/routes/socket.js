import express from 'express';
import { body, param } from 'express-validator';
import {
  getConnectionStats,
  checkUserOnline,
  sendTestNotification,
  broadcastAnnouncement,
  getOnlineProvidersInLocation,
  sendUrgentNotification,
  getDashboardData,
  notifyProviderOnline
} from '../controllers/socketController.js';
import { authenticateToken, requireAdmin, requireProvider, requireReceiver } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Validation rules
const userIdValidation = [
  param('userId')
    .isString()
    .withMessage('User ID must be a string')
    .notEmpty()
    .withMessage('User ID is required')
];

const locationValidation = [
  param('location')
    .isString()
    .withMessage('Location must be a string')
    .notEmpty()
    .withMessage('Location is required')
];

const testNotificationValidation = [
  ...userIdValidation,
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 200 })
    .withMessage('Message cannot exceed 200 characters'),
  body('type')
    .optional()
    .isString()
    .withMessage('Type must be a string')
];

const announcementValidation = [
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 500 })
    .withMessage('Message cannot exceed 500 characters'),
  body('userType')
    .optional()
    .isIn(['Provider', 'Receiver'])
    .withMessage('Invalid user type'),
  body('location')
    .optional()
    .isString()
    .withMessage('Location must be a string')
];

const urgentNotificationValidation = [
  ...locationValidation,
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 300 })
    .withMessage('Message cannot exceed 300 characters'),
  body('requestId')
    .optional()
    .isString()
    .withMessage('Request ID must be a string')
];

// Public routes (require authentication but no specific role)
router.get('/stats', getConnectionStats);
router.get('/dashboard', getDashboardData);
router.get('/user/:userId/online', userIdValidation, validateRequest, checkUserOnline);
router.get('/location/:location/providers', locationValidation, validateRequest, getOnlineProvidersInLocation);

// Provider routes
router.post('/provider/online', requireProvider, notifyProviderOnline);

// Receiver routes
router.post('/urgent/:location', requireReceiver, urgentNotificationValidation, validateRequest, sendUrgentNotification);

// Admin routes
router.post('/test/:userId', requireAdmin, testNotificationValidation, validateRequest, sendTestNotification);
router.post('/announcement', requireAdmin, announcementValidation, validateRequest, broadcastAnnouncement);

export default router;
