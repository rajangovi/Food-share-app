import express from 'express';
import { body, param, query } from 'express-validator';
import {
  upload,
  uploadSingleFile,
  uploadMultipleFiles,
  getAllFiles,
  getFileById,
  downloadFile,
  updateFile,
  deleteFile,
  getUserFiles,
  getFilesByEntity,
  getFileStats
} from '../controllers/fileController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Validation rules
const fileIdValidation = [
  param('fileId')
    .isString()
    .withMessage('File ID must be a string')
    .notEmpty()
    .withMessage('File ID is required')
];

const userIdValidation = [
  param('userId')
    .optional()
    .isString()
    .withMessage('User ID must be a string')
];

const entityValidation = [
  param('entityType')
    .isIn(['User', 'Provider', 'Receiver', 'FoodTransaction', 'Request', 'Verification'])
    .withMessage('Invalid entity type'),
  param('entityId')
    .isString()
    .withMessage('Entity ID must be a string')
    .notEmpty()
    .withMessage('Entity ID is required')
];

const uploadValidation = [
  body('category')
    .optional()
    .isIn([
      'profile-image',
      'food-image',
      'verification-document',
      'identity-proof',
      'address-proof',
      'business-license',
      'food-safety-certificate',
      'other'
    ])
    .withMessage('Invalid category'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean'),
  body('accessLevel')
    .optional()
    .isIn(['public', 'private', 'restricted'])
    .withMessage('Invalid access level'),
  body('associatedEntityType')
    .optional()
    .isIn(['User', 'Provider', 'Receiver', 'FoodTransaction', 'Request', 'Verification'])
    .withMessage('Invalid associated entity type'),
  body('associatedEntityId')
    .optional()
    .isString()
    .withMessage('Associated entity ID must be a string'),
  body('expiresAt')
    .optional()
    .isISO8601()
    .withMessage('Expires at must be a valid date')
];

const updateFileValidation = [
  ...fileIdValidation,
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Each tag cannot exceed 50 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean'),
  body('accessLevel')
    .optional()
    .isIn(['public', 'private', 'restricted'])
    .withMessage('Invalid access level'),
  body('category')
    .optional()
    .isIn([
      'profile-image',
      'food-image',
      'verification-document',
      'identity-proof',
      'address-proof',
      'business-license',
      'food-safety-certificate',
      'other'
    ])
    .withMessage('Invalid category')
];

const queryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('fileType')
    .optional()
    .isString()
    .withMessage('File type must be a string'),
  query('category')
    .optional()
    .isIn([
      'profile-image',
      'food-image',
      'verification-document',
      'identity-proof',
      'address-proof',
      'business-license',
      'food-safety-certificate',
      'other'
    ])
    .withMessage('Invalid category'),
  query('folder')
    .optional()
    .isIn([
      'uploads',
      'documents',
      'images',
      'videos',
      'audio',
      'profiles',
      'food-images',
      'verification-docs',
      'temp'
    ])
    .withMessage('Invalid folder'),
  query('status')
    .optional()
    .isIn(['Active', 'Deleted', 'Archived', 'Processing', 'Failed'])
    .withMessage('Invalid status'),
  query('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean'),
  query('search')
    .optional()
    .isString()
    .withMessage('Search must be a string')
];

// File upload routes
router.post(
  '/upload/single',
  upload.single('file'),
  uploadValidation,
  validateRequest,
  uploadSingleFile
);

router.post(
  '/upload/multiple',
  upload.array('files', 5),
  uploadValidation,
  validateRequest,
  uploadMultipleFiles
);

// File management routes
router.get('/', queryValidation, validateRequest, getAllFiles);
router.get('/stats', getFileStats);
router.get('/user/:userId?', userIdValidation, queryValidation, validateRequest, getUserFiles);
router.get('/entity/:entityType/:entityId', entityValidation, queryValidation, validateRequest, getFilesByEntity);
router.get('/:fileId', fileIdValidation, validateRequest, getFileById);
router.get('/:fileId/download', fileIdValidation, validateRequest, downloadFile);

// File update and delete routes
router.put('/:fileId', updateFileValidation, validateRequest, updateFile);
router.delete('/:fileId', fileIdValidation, validateRequest, deleteFile);

export default router;
