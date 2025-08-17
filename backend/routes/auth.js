import express from 'express';
import { body } from 'express-validator';
import {
  sendOTP,
  verifyOTP,
  refreshToken,
  logout,
  getCurrentUser,
  checkPhoneNumber
} from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const sendOTPValidation = [
  body('phoneNumber')
    .matches(/^\d{10}$/)
    .withMessage('Please provide a valid 10-digit phone number'),
  body('purpose')
    .optional()
    .isIn(['login', 'registration', 'password_reset', 'phone_verification'])
    .withMessage('Invalid purpose'),
  body('userType')
    .if(body('purpose').equals('registration'))
    .isIn(['Provider', 'Receiver'])
    .withMessage('User type must be Provider or Receiver for registration')
];

const verifyOTPValidation = [
  body('phoneNumber')
    .matches(/^\d{10}$/)
    .withMessage('Please provide a valid 10-digit phone number'),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .withMessage('OTP must be 6 digits'),
  body('purpose')
    .optional()
    .isIn(['login', 'registration', 'password_reset', 'phone_verification'])
    .withMessage('Invalid purpose'),
  body('userType')
    .if(body('purpose').equals('registration'))
    .isIn(['Provider', 'Receiver'])
    .withMessage('User type must be Provider or Receiver for registration'),
  body('profileData')
    .optional()
    .isObject()
    .withMessage('Profile data must be an object'),
  body('profileData.name')
    .if(body('purpose').equals('registration'))
    .notEmpty()
    .withMessage('Name is required for registration')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('profileData.location')
    .if(body('purpose').equals('registration'))
    .notEmpty()
    .withMessage('Location is required for registration')
    .isLength({ max: 200 })
    .withMessage('Location cannot exceed 200 characters'),
  body('profileData.providerType')
    .if((value, { req }) => req.body.purpose === 'registration' && req.body.userType === 'Provider')
    .isIn(['home', 'hotel'])
    .withMessage('Provider type must be home or hotel')
];

const refreshTokenValidation = [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token is required')
];

// Routes
router.post('/check-phone',
  body('phoneNumber')
    .matches(/^\d{10}$/)
    .withMessage('Please enter a valid 10-digit phone number'),
  validateRequest,
  checkPhoneNumber
);
router.post('/send-otp', sendOTPValidation, validateRequest, sendOTP);
router.post('/verify-otp', verifyOTPValidation, validateRequest, verifyOTP);
router.post('/refresh-token', refreshTokenValidation, validateRequest, refreshToken);
router.post('/logout', authenticateToken, logout);
router.get('/me', authenticateToken, getCurrentUser);

export default router;
