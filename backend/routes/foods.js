import express from 'express';
import { query, param, body } from 'express-validator';
import FoodTransaction from '../models/FoodTransaction.js';
import Provider from '../models/Provider.js';
import Receiver from '../models/Receiver.js';
import User from '../models/User.js';
import { authenticateToken, requireProvider, requireReceiver } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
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
    .notEmpty()
    .withMessage('Food ID is required')
];

const createFoodValidation = [
  body('name')
    .notEmpty()
    .withMessage('Food name is required')
    .isLength({ max: 100 })
    .withMessage('Food name cannot exceed 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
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
  body('coordinates.latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('coordinates.longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('canDeliver')
    .optional()
    .isBoolean()
    .withMessage('Can deliver must be a boolean'),
  body('deliveryRadius')
    .if(body('canDeliver').equals(true))
    .isFloat({ min: 0, max: 50 })
    .withMessage('Delivery radius must be between 0 and 50 km'),
  body('image')
    .optional()
    .isString()
    .withMessage('Image must be a string')
];

const updateFoodValidation = [
  body('name')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Food name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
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
  body('availableHours')
    .optional()
    .notEmpty()
    .withMessage('Available hours cannot be empty'),
  body('location')
    .optional()
    .isLength({ min: 1, max: 200 })
    .withMessage('Location must be between 1 and 200 characters'),
  body('pricing')
    .optional()
    .isIn(['free', 'paid'])
    .withMessage('Pricing must be free or paid'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('status')
    .optional()
    .isIn(['Available', 'Requested', 'Accepted', 'Picked', 'Delivered', 'Cancelled', 'Expired'])
    .withMessage('Status must be Available, Requested, Accepted, Picked, Delivered, Cancelled, or Expired')
    .customSanitizer(value => {
      // Normalize to proper case
      if (typeof value === 'string') {
        const normalized = value.toLowerCase();
        if (normalized === 'picked') return 'Picked';
        return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
      }
      return value;
    }),
  body('coordinates.latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('coordinates.longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('canDeliver')
    .optional()
    .isBoolean()
    .withMessage('Can deliver must be a boolean'),
  body('deliveryRadius')
    .optional()
    .isFloat({ min: 0, max: 50 })
    .withMessage('Delivery radius must be between 0 and 50 km'),
  body('image')
    .optional()
    .isString()
    .withMessage('Image must be a string'),
  body('requestedBy')
    .optional()
    .isString()
    .withMessage('Requested by must be a string')
];

// Get all available foods (public endpoint)
const getAllFoods = async (req, res) => {
  try {
    const { 
      category, 
      pricing, 
      providerType, 
      location, 
      search,
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    // Build query
    const query = {
      status: { $in: ['Available','Accepted']},
      expiresAt: { $gt: new Date() }
    };
    
    if (category) query.category = category;
    if (pricing) query.pricing = pricing;
    if (providerType) query.providerType = providerType;
    if (location) query.location = new RegExp(location, 'i');
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }
    
    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // Get foods with pagination
    const skip = (page - 1) * limit;
    const foods = await FoodTransaction.find(query)
      .populate({
        path: 'providerId',
        select: 'name location rating averageRating providerType',
        populate: {
          path: 'userId',
          select: 'phoneNumber'
        }
      })
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodTransaction.countDocuments(query);
    
    res.status(200).json({
      status: 'success',
      data: {
        foods,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
    
  } catch (error) {
    console.error('Get all foods error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get foods'
    });
  }
};

// Get food by ID (public endpoint)
const getFoodById = async (req, res) => {
  try {
    const { foodId } = req.params;
    
    const food = await FoodTransaction.findOne({
      _id: foodId,
      status: 'Available',
      expiresAt: { $gt: new Date() }
    }).populate({
      path: 'providerId',
      select: 'name location rating averageRating providerType description',
      populate: {
        path: 'userId',
        select: 'phoneNumber'
      }
    });
    
    if (!food) {
      return res.status(404).json({
        status: 'error',
        message: 'Food item not found or no longer available'
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: food
    });
    
  } catch (error) {
    console.error('Get food by ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get food details'
    });
  }
};

// Get foods by category (public endpoint)
const getFoodsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const validCategories = [
      'Main Course',
      'Snacks',
      'Desserts',
      'Beverages',
      'Fruits',
      'Vegetables',
      'Bakery Items',
      'Other'
    ];
    
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid category'
      });
    }
    
    const skip = (page - 1) * limit;
    const foods = await FoodTransaction.findByCategory(category)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodTransaction.countDocuments({
      category,
      status: 'Available',
      expiresAt: { $gt: new Date() }
    });
    
    res.status(200).json({
      status: 'success',
      data: {
        foods,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
    
  } catch (error) {
    console.error('Get foods by category error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get foods by category'
    });
  }
};

// Create new food item (Provider only)
const createFood = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      quantity,
      availableHours,
      location,
      coordinates,
      pricing,
      price,
      providerType,
      image,
      canDeliver,
      deliveryRadius
      // Note: providerId, providerPhone, providerName are automatically set from authenticated user
    } = req.body;

    // Get provider information from authenticated user
    const provider = req.provider;

    // Validate provider type matches
    if (provider.providerType !== providerType) {
      return res.status(400).json({
        status: 'error',
        message: `Provider type mismatch. Your account is registered as '${provider.providerType}' but you're trying to add food as '${providerType}'`
      });
    }

    // Create food item
    const foodData = {
      name,
      description,
      category,
      quantity,
      availableHours,
      location,
      pricing,
      providerType,
      providerId: provider._id,
      providerPhone: req.user.phoneNumber,
      providerName: provider.name,
      createdBy: {
        userId: req.user._id,
        type: "Provider",
        id:provider._id,
        name: provider.name,
        phone: req.user.phoneNumber
      },
      logs: [{
        oldStatus: null,
        newStatus: 'Available',
        remarks: 'Food item created',
        loggedAt: new Date(),
        loggedBy: req.user._id
      }]
    };

    // Add optional fields
    if (coordinates && coordinates.latitude && coordinates.longitude) {
      foodData.coordinates = coordinates;
    }

    if (pricing === 'paid' && price !== undefined) {
      foodData.price = price;
    }

    if (image) {
      foodData.image = image;
    }

    if (canDeliver !== undefined) {
      foodData.canDeliver = canDeliver;
    }

    if (deliveryRadius !== undefined) {
      foodData.deliveryRadius = deliveryRadius;
    }

    const food = new FoodTransaction(foodData);
    console.log('1111111111111111111',food)
    await food.save();

    // Populate provider information for response
    await food.populate({
      path: 'providerId',
      select: 'name location rating averageRating providerType',
      populate: {
        path: 'userId',
        select: 'phoneNumber'
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Food item created successfully',
      data: food
    });

  } catch (error) {
    console.error('Create food error:', error);

    // More detailed error response for development
    if (process.env.NODE_ENV === 'development') {
      res.status(500).json({
        status: 'error',
        message: 'Failed to create food item',
        error: error.message,
        details: error.stack
      });
    } else {
      res.status(500).json({
        status: 'error',
        message: 'Failed to create food item'
      });
    }
  }
};

// Update food item (Provider only for own foods, or any authenticated user for status updates)
const updateFood = async (req, res) => {
  try {
    const { foodId } = req.params;
    const updates = req.body;

    // Find the food item
    const food = await FoodTransaction.findById(foodId);
    if (!food) {
      return res.status(404).json({
        status: 'error',
        message: 'Food item not found'
      });
    }

    // Check permissions
    const isProvider = req.user.userType === 'Provider';
    const isReceiver = req.user.userType === 'Receiver';
    const isStatusUpdate = Object.keys(updates).length === 1 && updates.status;

    // Get provider/receiver profile if needed
    let userProfile = null;
    if (isProvider) {
      userProfile = await Provider.findOne({ userId: req.user._id });
      console.log('Provider lookup:', { userId: req.user._id, userProfile: userProfile ? userProfile._id : null });
    } else if (isReceiver) {
      userProfile = await Receiver.findOne({ userId: req.user._id });
      console.log('Receiver lookup:', { userId: req.user._id, userProfile: userProfile ? userProfile._id : null });
    }

    // Check if user profile was found
    if ((isProvider || isReceiver) && !userProfile) {
      return res.status(404).json({
        status: 'error',
        message: `${isProvider ? 'Provider' : 'Receiver'} profile not found for user ${req.user._id}`
      });
    }

    const isOwner = isProvider && userProfile && food.providerId === userProfile._id;

    // Providers can only update their own food items (except for status updates)
    if (isProvider && !isOwner && !isStatusUpdate) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only update your own food items'
      });
    }

    // Receivers can only update status to 'Requested' or 'Cancelled' (if they requested it)
    if (isReceiver && !isStatusUpdate) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only update food status'
      });
    }

    if (isReceiver && updates.status && !['Requested', 'Accepted', 'Cancelled'].includes(updates.status)) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only request, accept, or cancel food items'
      });
    }

    // If receiver is cancelling, they must be the one who requested it
    if (isReceiver && updates.status === 'Cancelled' && food.requestedBy !== userProfile?._id) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only cancel your own requests'
      });
    }

    // Handle status updates with simplified workflow and logging
    if (updates.status) {
      const oldStatus = food.status;
      const newStatus = updates.status;
      const loggedBy = req.user._id;
      const loggedAt = new Date();

      switch (updates.status) {
        case 'Requested':
          if (food.status !== 'Available') {
            return res.status(400).json({
              status: 'error',
              message: 'Food item is not available for request'
            });
          }
          if (!isReceiver) {
            return res.status(403).json({
              status: 'error',
              message: 'Only receivers can request food items'
            });
          }
          updates.requestedBy = userProfile._id;
          updates.requestedAt = new Date();

          // Add log entry
          updates.$push = {
            logs: {
              oldStatus,
              newStatus,
              remarks: `Food requested by ${userProfile.name}`,
              loggedAt,
              loggedBy
            }
          };
          break;

        case 'Accepted':
          if (!['Available', 'Requested'].includes(food.status)) {
            return res.status(400).json({
              status: 'error',
              message: 'Food item must be available or requested before it can be accepted'
            });
          }
          // Permission logic for accepting:
          // 1. Provider can always accept (their own food)
          // 2. Receiver can accept if food is Available (direct acceptance)
          // 3. Receiver can accept if they are the one who requested it
          const canAccept = isOwner ||
                           (isReceiver && food.status === 'Available') ||
                           (isReceiver && food.requestedBy === userProfile?._id);

          if (!canAccept) {
            return res.status(403).json({
              status: 'error',
              message: 'Only the provider or receivers can accept available food or their own requests'
            });
          }
          updates.acceptedAt = new Date();

          // If receiver is accepting an available food directly, set them as the requester
          if (isReceiver && food.status === 'Available') {
            updates.requestedBy = userProfile._id;
            updates.requestedAt = new Date();
          }

          // Add log entry
          const acceptedBy = isOwner ? 'provider' : 'receiver';
          const logMessage = food.status === 'Available'
            ? `Food accepted directly by ${acceptedBy} ${userProfile.name}`
            : `Request accepted by ${acceptedBy} ${userProfile.name}`;

          updates.$push = {
            logs: {
              oldStatus,
              newStatus,
              remarks: logMessage,
              loggedAt,
              loggedBy
            }
          };
          break;

        case 'Picked':
          if (food.status !== 'Accepted') {
            return res.status(400).json({
              status: 'error',
              message: 'Food item must be accepted before it can be marked as picked'
            });
          }
          if (!isOwner) {
            return res.status(403).json({
              status: 'error',
              message: 'Only the food provider can mark items as picked'
            });
          }
          updates.pickedAt = new Date();

          // Add log entry
          updates.$push = {
            logs: {
              oldStatus,
              newStatus,
              remarks: `Food marked as picked by provider ${userProfile.name}`,
              loggedAt,
              loggedBy
            }
          };
          break;

        case 'Delivered':
          if (food.status !== 'Picked') {
            return res.status(400).json({
              status: 'error',
              message: 'Food item must be picked before it can be marked as delivered'
            });
          }
          // Both provider and receiver can mark as delivered
          if (!isOwner && !(isReceiver && food.requestedBy === userProfile?._id)) {
            return res.status(403).json({
              status: 'error',
              message: 'Only the provider or the receiver can mark as delivered'
            });
          }
          updates.deliveredAt = new Date();

          // Add log entry
          const deliveredBy = isOwner ? 'provider' : 'receiver';
          updates.$push = {
            logs: {
              oldStatus,
              newStatus,
              remarks: `Food marked as delivered by ${deliveredBy} ${userProfile.name}`,
              loggedAt,
              loggedBy
            }
          };
          break;

        case 'Cancelled':
          if (!['Requested', 'Accepted', 'Picked'].includes(food.status)) {
            return res.status(400).json({
              status: 'error',
              message: 'Can only cancel requested, accepted, or picked items'
            });
          }
          // Both provider and receiver (who requested) can cancel
          if (!isOwner && !(isReceiver && food.requestedBy === userProfile?._id)) {
            return res.status(403).json({
              status: 'error',
              message: 'Only the provider or the requester can cancel'
            });
          }
          updates.cancelledAt = new Date();
          updates.cancelledBy = req.user._id;

          // Add log entry
          const cancelledBy = isOwner ? 'provider' : 'receiver';
          updates.$push = {
            logs: {
              oldStatus,
              newStatus,
              remarks: `Food cancelled by ${cancelledBy} ${userProfile.name}`,
              loggedAt,
              loggedBy
            }
          };
          break;

        case 'Available':
          // Only provider can make their food available again
          if (!isOwner) {
            return res.status(403).json({
              status: 'error',
              message: 'Only the food provider can make items available'
            });
          }
          // Reset all tracking when making available again
          updates.requestedBy = null;
          updates.requestedAt = null;
          updates.acceptedAt = null;
          updates.pickedAt = null;
          updates.deliveredAt = null;
          updates.cancelledAt = null;
          updates.cancelledBy = null;

          // Add log entry
          updates.$push = {
            logs: {
              oldStatus,
              newStatus,
              remarks: `Food made available again by provider ${userProfile.name}`,
              loggedAt,
              loggedBy
            }
          };
          break;

        case 'Expired':
          // Only provider can mark as expired
          if (!isOwner) {
            return res.status(403).json({
              status: 'error',
              message: 'Only the food provider can mark items as expired'
            });
          }
          updates.expiredAt = new Date();

          // Add log entry
          updates.$push = {
            logs: {
              oldStatus,
              newStatus,
              remarks: `Food marked as expired by provider ${userProfile.name}`,
              loggedAt,
              loggedBy
            }
          };
          break;
      }
    }

    // Prevent updating certain fields
    delete updates.providerId;
    delete updates.providerPhone;
    delete updates.providerName;
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    // Update the food item
    let updateOperation = { ...updates };

    // Handle $push operation for logs separately if it exists
    if (updates.$push) {
      const pushOperation = updates.$push;
      delete updateOperation.$push;

      // First update the main fields, then push to logs
      await FoodTransaction.findByIdAndUpdate(
        foodId,
        updateOperation,
        { new: false, runValidators: true }
      );

      // Then push to logs array
      await FoodTransaction.findByIdAndUpdate(
        foodId,
        { $push: pushOperation },
        { new: false }
      );
    } else {
      // Regular update without logs
      await FoodTransaction.findByIdAndUpdate(
        foodId,
        updateOperation,
        { new: false, runValidators: true }
      );
    }

    // Get the final updated document with populated fields
    const updatedFood = await FoodTransaction.findById(foodId).populate({
      path: 'providerId',
      select: 'name location rating averageRating providerType',
      populate: {
        path: 'userId',
        select: 'phoneNumber'
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Food item updated successfully',
      data: updatedFood
    });

  } catch (error) {
    console.error('Update food error:', error);

    if (process.env.NODE_ENV === 'development') {
      res.status(500).json({
        status: 'error',
        message: 'Failed to update food item',
        error: error.message
      });
    } else {
      res.status(500).json({
        status: 'error',
        message: 'Failed to update food item'
      });
    }
  }
};

// Get food statistics (public endpoint)
const getFoodStats = async (req, res) => {
  try {
    const totalFoods = await FoodTransaction.countDocuments({ status: 'Available' });
    const freeFoods = await FoodTransaction.countDocuments({ status: 'Available', pricing: 'free' });
    const paidFoods = await FoodTransaction.countDocuments({ status: 'Available', pricing: 'paid' });

    // Category breakdown
    const categoryStats = await FoodTransaction.aggregate([
      { $match: { status: 'Available' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Provider type breakdown
    const providerTypeStats = await FoodTransaction.aggregate([
      { $match: { status: 'Available' } },
      { $group: { _id: '$providerType', count: { $sum: 1 } } }
    ]);
    
    res.status(200).json({
      status: 'success',
      data: {
        totalFoods,
        freeFoods,
        paidFoods,
        categoryBreakdown: categoryStats,
        providerTypeBreakdown: providerTypeStats
      }
    });
    
  } catch (error) {
    console.error('Get food stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get food statistics'
    });
  }
};

// Fix missing profile endpoint - temporary
const fixMissingProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    // Check if profile already exists
    if (user.userType === 'Provider') {
      const existingProvider = await Provider.findOne({ userId });
      if (existingProvider) {
        return res.json({ status: 'success', message: 'Provider profile already exists', data: existingProvider });
      }

      // Create missing provider profile
      const provider = new Provider({
        userId: user._id,
        name: 'Default Provider Name', // You should update this
        location: 'Default Location', // You should update this
        providerType: 'home'
      });
      await provider.save();

      return res.json({ status: 'success', message: 'Provider profile created', data: provider });

    } else if (user.userType === 'Receiver') {
      const existingReceiver = await Receiver.findOne({ userId });
      if (existingReceiver) {
        return res.json({ status: 'success', message: 'Receiver profile already exists', data: existingReceiver });
      }

      // Create missing receiver profile
      const receiver = new Receiver({
        userId: user._id,
        name: 'Default Receiver Name', // You should update this
        location: 'Default Location' // You should update this
      });
      await receiver.save();

      return res.json({ status: 'success', message: 'Receiver profile created', data: receiver });
    }

    return res.status(400).json({ status: 'error', message: 'Invalid user type' });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Routes
router.get('/', browseFoodsValidation, validateRequest, getAllFoods);
router.post('/', authenticateToken, requireProvider, createFoodValidation, validateRequest, createFood);
router.put('/:foodId', authenticateToken, updateFoodValidation, validateRequest, updateFood);
router.get('/stats', getFoodStats);
router.get('/category/:category', getFoodsByCategory);
router.post('/fix-profile/:userId', fixMissingProfile); // Temporary fix route
router.get('/:foodId', foodIdValidation, validateRequest, getFoodById);

export default router;
