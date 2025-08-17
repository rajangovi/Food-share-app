import express from 'express';
import { query, param, body } from 'express-validator';
import FoodTransaction from '../models/FoodTransaction.js';
import Provider from '../models/Provider.js';
import Receiver from '../models/Receiver.js';
import { authenticateToken } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Validation rules
const getRequestsValidation = [
  query('status')
    .optional()
    .isIn(['Requested', 'Accepted', 'Picked', 'Delivered', 'Cancelled'])
    .withMessage('Invalid status'),
  query('userType')
    .optional()
    .isIn(['provider', 'receiver'])
    .withMessage('User type must be provider or receiver'),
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

const updateRequestValidation = [
  param('requestId')
    .isMongoId()
    .withMessage('Invalid request ID'),
  body('status')
    .isIn(['Accepted', 'Picked', 'Delivered', 'Cancelled'])
    .withMessage('Status must be Accepted, Picked, Delivered, or Cancelled'),
  body('remarks')
    .optional()
    .isLength({ max: 300 })
    .withMessage('Remarks cannot exceed 300 characters')
];

// Get all requests (unified endpoint for both providers and receivers)
export const getAllRequests = async (req, res) => {
  try {
    const userId = req.user._id;
    const userType = req.user.userType;
    const { status, userType: filterUserType, page = 1, limit = 10 } = req.query;

    let userProfile;
    let query = {};

    // Get user profile based on type
    if (userType === 'Provider' || filterUserType === 'provider') {
      userProfile = await Provider.findOne({ userId });
      if (!userProfile) {
        return res.status(404).json({
          status: 'error',
          message: 'Provider profile not found'
        });
      }
      // Get requests for provider's food items
      query.providerId = userProfile._id;
      query.status = { $in: ['Requested', 'Accepted', 'Picked', 'Delivered'] };
    } else if (userType === 'Receiver' || filterUserType === 'receiver') {
      userProfile = await Receiver.findOne({ userId });
      if (!userProfile) {
        return res.status(404).json({
          status: 'error',
          message: 'Receiver profile not found'
        });
      }
      // Get requests made by receiver
      query.requestedBy = userProfile._id;
      query.status = { $in: ['Requested', 'Accepted', 'Picked', 'Delivered'] };
    } else {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid user type'
      });
    }

    // Apply status filter if provided
    if (status) {
      query.status = status;
    }

    // Pagination
    const skip = (page - 1) * limit;

    // Get requests with population
    const requests = await FoodTransaction.find(query)
      .populate('providerId', 'name location userId')
      .populate('requestedBy', 'name location userId')
      .sort({ requestedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodTransaction.countDocuments(query);

    // Format response data
    const formattedRequests = requests.map(request => ({
      _id: request._id,
      foodName: request.name,
      description: request.description,
      category: request.category,
      quantity: request.quantity,
      location: request.location,
      status: request.status,
      pricing: request.pricing,
      price: request.price,
      formattedPrice: request.formattedPrice,
      provider: {
        _id: request.providerId._id,
        name: request.providerId.name,
        location: request.providerId.location
      },
      receiver: request.requestedBy ? {
        _id: request.requestedBy._id,
        name: request.requestedBy.name,
        location: request.requestedBy.location
      } : null,
      timestamps: {
        createdAt: request.createdAt,
        requestedAt: request.requestedAt,
        acceptedAt: request.acceptedAt,
        pickedAt: request.pickedAt,
        deliveredAt: request.deliveredAt
      },
      logs: request.logs
    }));

    res.status(200).json({
      status: 'success',
      data: {
        requests: formattedRequests,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        },
        userType: userType.toLowerCase(),
        userProfile: {
          _id: userProfile._id,
          name: userProfile.name,
          location: userProfile.location
        }
      }
    });

  } catch (error) {
    console.error('Get all requests error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get requests'
    });
  }
};

// Get specific request by ID
export const getRequestById = async (req, res) => {
  try {
    const { requestId } = req.params;
    const userId = req.user._id;
    const userType = req.user.userType;

    // Find the request (food transaction)
    const request = await FoodTransaction.findById(requestId)
      .populate('providerId', 'name location userId phoneNumber')
      .populate('requestedBy', 'name location userId phoneNumber');

    if (!request) {
      return res.status(404).json({
        status: 'error',
        message: 'Request not found'
      });
    }

    // Check if user has permission to view this request
    let hasPermission = false;
    if (userType === 'Provider') {
      const provider = await Provider.findOne({ userId });
      hasPermission = provider && request.providerId._id.toString() === provider._id.toString();
    } else if (userType === 'Receiver') {
      const receiver = await Receiver.findOne({ userId });
      hasPermission = receiver && request.requestedBy && request.requestedBy._id.toString() === receiver._id.toString();
    }

    if (!hasPermission) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view this request'
      });
    }

    // Format response
    const formattedRequest = {
      _id: request._id,
      foodName: request.name,
      description: request.description,
      category: request.category,
      quantity: request.quantity,
      location: request.location,
      coordinates: request.coordinates,
      status: request.status,
      pricing: request.pricing,
      price: request.price,
      formattedPrice: request.formattedPrice,
      canDeliver: request.canDeliver,
      deliveryRadius: request.deliveryRadius,
      provider: {
        _id: request.providerId._id,
        name: request.providerId.name,
        location: request.providerId.location,
        phoneNumber: request.providerId.phoneNumber
      },
      receiver: request.requestedBy ? {
        _id: request.requestedBy._id,
        name: request.requestedBy.name,
        location: request.requestedBy.location,
        phoneNumber: request.requestedBy.phoneNumber
      } : null,
      timestamps: {
        createdAt: request.createdAt,
        requestedAt: request.requestedAt,
        acceptedAt: request.acceptedAt,
        pickedAt: request.pickedAt,
        deliveredAt: request.deliveredAt,
        expiresAt: request.expiresAt
      },
      logs: request.logs
    };

    res.status(200).json({
      status: 'success',
      data: formattedRequest
    });

  } catch (error) {
    console.error('Get request by ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get request details'
    });
  }
};

// Update request status (accept, pick, deliver, cancel)
export const updateRequestStatus = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, remarks } = req.body;
    const userId = req.user._id;
    const userType = req.user.userType;

    // Find the request
    const request = await FoodTransaction.findById(requestId);
    if (!request) {
      return res.status(404).json({
        status: 'error',
        message: 'Request not found'
      });
    }

    // Check permissions and validate status transitions
    let userProfile;
    if (userType === 'Provider') {
      userProfile = await Provider.findOne({ userId });
      if (!userProfile || request.providerId.toString() !== userProfile._id.toString()) {
        return res.status(403).json({
          status: 'error',
          message: 'You can only update requests for your own food items'
        });
      }
    } else if (userType === 'Receiver') {
      userProfile = await Receiver.findOne({ userId });
      if (!userProfile || !request.requestedBy || request.requestedBy.toString() !== userProfile._id.toString()) {
        return res.status(403).json({
          status: 'error',
          message: 'You can only update your own requests'
        });
      }
      // Receivers can only cancel requests
      if (status !== 'Cancelled') {
        return res.status(403).json({
          status: 'error',
          message: 'Receivers can only cancel requests'
        });
      }
    }

    // Update the request using the existing food update logic
    const oldStatus = request.status;
    const updateData = {
      status,
      $push: {
        logs: {
          oldStatus,
          newStatus: status,
          remarks: remarks || `Status updated to ${status}`,
          loggedAt: new Date(),
          loggedBy: userId
        }
      }
    };

    // Add timestamp fields based on status
    switch (status) {
      case 'Accepted':
        updateData.acceptedAt = new Date();
        break;
      case 'Picked':
        updateData.pickedAt = new Date();
        break;
      case 'Delivered':
        updateData.deliveredAt = new Date();
        break;
      case 'Cancelled':
        updateData.cancelledAt = new Date();
        updateData.cancelledBy = userId;
        break;
    }

    const updatedRequest = await FoodTransaction.findByIdAndUpdate(
      requestId,
      updateData,
      { new: true }
    ).populate('providerId', 'name location')
      .populate('requestedBy', 'name location');

    res.status(200).json({
      status: 'success',
      message: `Request ${status.toLowerCase()} successfully`,
      data: updatedRequest
    });

  } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update request status'
    });
  }
};

// Routes
router.get('/', getRequestsValidation, validateRequest, getAllRequests);
router.get('/:requestId', requestIdValidation, validateRequest, getRequestById);
router.put('/:requestId', updateRequestValidation, validateRequest, updateRequestStatus);

export default router;
