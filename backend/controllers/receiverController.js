import Receiver from '../models/Receiver.js';
import FoodTransaction from '../models/FoodTransaction.js';

import Provider from '../models/Provider.js';

// Get receiver profile
export const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const receiver = await Receiver.findOne({ userId }).populate('userId', 'phoneNumber isActive lastLogin');
    
    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'Receiver profile not found'
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: receiver
    });
    
  } catch (error) {
    console.error('Get receiver profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get receiver profile'
    });
  }
};

// Update receiver profile
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const updateData = req.body;
    
    // Remove fields that shouldn't be updated directly
    delete updateData.userId;
    delete updateData.totalFoodsReceived;
    delete updateData.rating;
    delete updateData.totalRatings;
    delete updateData.ratingSum;
    
    const receiver = await Receiver.findOneAndUpdate(
      { userId },
      updateData,
      { new: true, runValidators: true }
    ).populate('userId', 'phoneNumber');
    
    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'Receiver profile not found'
      });
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: receiver
    });
    
  } catch (error) {
    console.error('Update receiver profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update profile'
    });
  }
};

// Browse available foods
export const browseFoods = async (req, res) => {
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
      status: 'Available',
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
    console.error('Browse foods error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to browse foods'
    });
  }
};

// Get food details
export const getFoodDetails = async (req, res) => {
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
    console.error('Get food details error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get food details'
    });
  }
};

// Request food
export const requestFood = async (req, res) => {
  try {
    const userId = req.user._id;
    const { foodId } = req.params;
    const { message } = req.body;
    
    // Get receiver profile
    const receiver = await Receiver.findOne({ userId }).populate('userId', 'phoneNumber');
    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'Receiver profile not found'
      });
    }
    
    // Check if food is available
    const food = await FoodTransaction.findOne({
      _id: foodId,
      status: 'Available',
      expiresAt: { $gt: new Date() }
    }).populate('providerId', 'name userId');
    
    if (!food) {
      return res.status(404).json({
        status: 'error',
        message: 'Food item not found or no longer available'
      });
    }
    
    // Check if receiver already requested this food
    if (food.requestedBy === receiver._id) {
      return res.status(400).json({
        status: 'error',
        message: 'You have already requested this food item'
      });
    }

    // Update food status to requested with logging
    const updatedFood = await FoodTransaction.findByIdAndUpdate(
      foodId,
      {
        status: 'Requested',
        requestedBy: receiver._id,
        requestedAt: new Date(),
        $push: {
          logs: {
            oldStatus: 'Available',
            newStatus: 'Requested',
            remarks: `Food requested by receiver ${receiver.name}`,
            loggedAt: new Date(),
            loggedBy: userId
          }
        }
      },
      { new: true }
    );
    
    // Update receiver statistics
    await receiver.incrementRequests();
    
    res.status(200).json({
      status: 'success',
      message: 'Food request sent successfully',
      data: updatedFood
    });
    
  } catch (error) {
    console.error('Request food error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to request food'
    });
  }
};

// Get receiver's food requests (foods they have requested)
export const getRequests = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;

    // Get receiver profile
    const receiver = await Receiver.findOne({ userId });
    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'Receiver profile not found'
      });
    }

    // Build query for foods requested by this receiver
    const query = {
      requestedBy: receiver._id,
      status: { $in: ['Requested', 'Accepted', 'Picked', 'Delivered'] }
    };

    if (status) {
      query.status = status;
    }

    // Get requested foods with pagination
    const skip = (page - 1) * limit;
    const requests = await FoodTransaction.find(query)
      .populate('providerId', 'name location')
      .sort({ requestedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodTransaction.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        requests,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get receiver requests error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get requests'
    });
  }
};

// Cancel request - now handled through food status updates
export const cancelRequest = async (req, res) => {
  res.status(501).json({
    status: 'error',
    message: 'Function temporarily disabled - use PUT /api/foods/:foodId with status: "Cancelled" instead'
  });
};

// Mark request as completed - now handled through food status updates
export const completeRequest = async (req, res) => {
  res.status(501).json({
    status: 'error',
    message: 'Function temporarily disabled - use PUT /api/foods/:foodId with status: "Delivered" instead'
  });
};

// Rate provider - will be implemented with new rating system
export const rateProvider = async (req, res) => {
  res.status(501).json({
    status: 'error',
    message: 'Rating system will be implemented with new food transaction workflow'
  });
};

// Get receiver dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get receiver profile
    const receiver = await Receiver.findOne({ userId });
    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'Receiver profile not found'
      });
    }
    
    // Get statistics from FoodTransaction
    const totalRequests = await FoodTransaction.countDocuments({ requestedBy: receiver._id });
    const pendingRequests = await FoodTransaction.countDocuments({
      requestedBy: receiver._id,
      status: 'Requested'
    });
    const acceptedRequests = await FoodTransaction.countDocuments({
      requestedBy: receiver._id,
      status: 'Accepted'
    });
    const pickedRequests = await FoodTransaction.countDocuments({
      requestedBy: receiver._id,
      status: 'Picked'
    });
    const completedRequests = await FoodTransaction.countDocuments({
      requestedBy: receiver._id,
      status: 'Delivered'
    });

    // Available foods count
    const availableFoods = await FoodTransaction.countDocuments({
      status: 'Available',
      expiresAt: { $gt: new Date() }
    });

    // Recent activity
    const recentRequests = await FoodTransaction.find({
      requestedBy: receiver._id,
      status: { $in: ['Requested', 'Accepted', 'Picked', 'Delivered'] }
    })
      .populate('providerId', 'name location')
      .sort({ requestedAt: -1 })
      .limit(5);
    
    res.status(200).json({
      status: 'success',
      data: {
        stats: {
          totalRequests,
          pendingRequests,
          acceptedRequests,
          pickedRequests,
          completedRequests,
          availableFoods,
          totalFoodsReceived: receiver.totalFoodsReceived,
          averageRating: receiver.averageRating,
          completionRate: receiver.completionRate,
          cancellationRate: receiver.cancellationRate
        },
        recentActivity: {
          requests: recentRequests
        }
      }
    });
    
  } catch (error) {
    console.error('Get receiver dashboard stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get dashboard stats'
    });
  }
};
