import express from 'express';
import { body, param } from 'express-validator';
import {
  getAllSequences,
  getSequenceInfo,
  getSequenceStats,
  resetSequence,
  resetAllSequences,
  initializeSequences,
  generateNextId,
  validateSequenceId
} from '../controllers/sequenceController.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const collectionNameValidation = [
  param('collectionName')
    .isIn(['users', 'providers', 'receivers', 'foodtransactions', 'requests', 'otps', 'files', 'foodrequests'])
    .withMessage('Invalid collection name')
];

const resetSequenceValidation = [
  ...collectionNameValidation,
  body('newValue')
    .optional()
    .isInt({ min: 0 })
    .withMessage('New value must be a non-negative integer')
];

const resetAllSequencesValidation = [
  body('newValue')
    .optional()
    .isInt({ min: 0 })
    .withMessage('New value must be a non-negative integer')
];

const validateSequenceIdValidation = [
  ...collectionNameValidation,
  body('sequenceId')
    .notEmpty()
    .withMessage('Sequence ID is required')
    .isString()
    .withMessage('Sequence ID must be a string')
];

// Public routes (for development/testing - remove in production)
router.get('/stats', getSequenceStats);
router.get('/', getAllSequences);
router.get('/:collectionName', collectionNameValidation, validateRequest, getSequenceInfo);

// Protected routes (require authentication)
router.use(authenticateToken);

// Admin operations
router.post('/initialize', initializeSequences);
router.put('/:collectionName/reset', resetSequenceValidation, validateRequest, resetSequence);
router.put('/reset-all', resetAllSequencesValidation, validateRequest, resetAllSequences);

// Testing/utility routes
router.post('/:collectionName/generate', collectionNameValidation, validateRequest, generateNextId);
router.post('/:collectionName/validate', validateSequenceIdValidation, validateRequest, validateSequenceId);

export default router;
