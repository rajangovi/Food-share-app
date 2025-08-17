import Provider from '../models/Provider.js';
import FoodTransaction from '../models/FoodTransaction.js';

import User from '../models/User.js';

// Get provider profile
export const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const provider = await Provider.findOne({ userId }).populate('userId', 'phoneNumber isActive lastLogin');
    
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found'
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: provider
    });
    
  } catch (error) {
    console.error('Get provider profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get provider profile'
    });
  }
};

// Update provider profile
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const updateData = req.body;
    
    // Remove fields that shouldn't be updated directly
    delete updateData.userId;
    delete updateData.totalFoodsShared;
    delete updateData.rating;
    delete updateData.totalRatings;
    delete updateData.ratingSum;
    
    const provider = await Provider.findOneAndUpdate(
      { userId },
      updateData,
      { new: true, runValidators: true }
    ).populate('userId', 'phoneNumber');
    
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found'
      });
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: provider
    });
    
  } catch (error) {
    console.error('Update provider profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update profile'
    });
  }
};

// Add food item
export const addFood = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get provider profile
    const provider = await Provider.findOne({ userId }).populate('userId', 'phoneNumber');
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found'
      });
    }
    
    // Create food item
    const foodData = {
      ...req.body,
      providerId: provider._id,
      providerPhone: provider.userId.phoneNumber,
      providerName: provider.name
    };
    
    const foodTransaction = new FoodTransaction(foodData);
    await foodTransaction.save();
    
    // Update provider statistics
    await provider.incrementFoodShared();
    
    res.status(201).json({
      status: 'success',
      message: 'Food item added successfully',
      data: foodTransaction
    });
    
  } catch (error) {
    console.error('Add food error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to add food item'
    });
  }
};

// Get provider's food items
export const getFoods = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;
    
    // Get provider profile
    const provider = await Provider.findOne({ userId });
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found'
      });
    }
    
    // Build query
    const query = { providerId: provider._id };
    if (status) {
      query.status = status;
    }
    
    // Get foods with pagination
    const skip = (page - 1) * limit;
    const foods = await FoodTransaction.find(query)
      .sort({ createdAt: -1 })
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
    console.error('Get provider foods error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get food items'
    });
  }
};

// Update food item
export const updateFood = async (req, res) => {
  try {
    const userId = req.user._id;
    const { foodId } = req.params;
    const updateData = req.body;
    
    // Get provider profile
    const provider = await Provider.findOne({ userId });
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found'
      });
    }
    
    // Remove fields that shouldn't be updated
    delete updateData.providerId;
    delete updateData.providerPhone;
    delete updateData.providerName;
    delete updateData.requestedBy;
    delete updateData.requestedAt;
    
    const foodTransaction = await FoodTransaction.findOneAndUpdate(
      { _id: foodId, providerId: provider._id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!foodTransaction) {
      return res.status(404).json({
        status: 'error',
        message: 'Food item not found or access denied'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Food item updated successfully',
      data: foodTransaction
    });
    
  } catch (error) {
    console.error('Update food error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update food item'
    });
  }
};

// Delete food item
export const deleteFood = async (req, res) => {
  try {
    const userId = req.user._id;
    const { foodId } = req.params;
    
    // Get provider profile
    const provider = await Provider.findOne({ userId });
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found'
      });
    }
    
    const foodTransaction = await FoodTransaction.findOneAndDelete({
      _id: foodId,
      providerId: provider._id,
      status: { $in: ['Available', 'Expired'] } // Can only delete if not requested/completed
    });

    if (!foodTransaction) {
      return res.status(404).json({
        status: 'error',
        message: 'Food item not found or cannot be deleted'
      });
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Food item deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete food error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete food item'
    });
  }
};

// Get requests for provider's food items
export const getRequests = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, page = 1, limit = 10 } = req.query;
    
    // Get provider profile
    const provider = await Provider.findOne({ userId });
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found'
      });
    }
    
    // Build query
    const query = { providerId: provider._id };
    if (status) {
      query.status = status;
    }
    
    // Get requested foods with pagination
    const skip = (page - 1) * limit;
    const requests = await FoodTransaction.find({
      providerId: provider._id,
      status: { $in: ['Requested', 'Accepted', 'Picked', 'Delivered'] }
    })
      .populate('requestedBy', 'name location')
      .sort({ requestedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodTransaction.countDocuments({
      providerId: provider._id,
      status: { $in: ['Requested', 'Accepted', 'Picked', 'Delivered'] }
    });
    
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
    console.error('Get provider requests error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get requests'
    });
  }
};

// Note: Request handling is now done through food status updates
// Use PUT /api/foods/:foodId with status: "Accepted" to accept requests, then "Picked" when ready

// Get provider dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get provider profile
    const provider = await Provider.findOne({ userId });
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found'
      });
    }
    
    // Get statistics
    const totalFoods = await FoodTransaction.countDocuments({ providerId: provider._id });
    const availableFoods = await FoodTransaction.countDocuments({
      providerId: provider._id,
      status: 'Available'
    });
    const completedFoods = await FoodTransaction.countDocuments({
      providerId: provider._id,
      status: 'Completed'
    });
    const pendingRequests = await FoodTransaction.countDocuments({
      providerId: provider._id,
      status: 'Requested'
    });

    // Recent activity
    const recentFoods = await FoodTransaction.find({ providerId: provider._id })
      .sort({ createdAt: -1 })
      .limit(5);

    const recentRequests = await FoodTransaction.find({
      providerId: provider._id,
      status: { $in: ['Requested', 'Accepted', 'Picked', 'Delivered'] }
    })
      .populate('requestedBy', 'name location')
      .sort({ requestedAt: -1 })
      .limit(5);
    
    res.status(200).json({
      status: 'success',
      data: {
        stats: {
          totalFoods,
          availableFoods,
          completedFoods,
          pendingRequests,
          totalFoodsShared: provider.totalFoodsShared,
          averageRating: provider.averageRating,
          completionRate: provider.completionRate
        },
        recentActivity: {
          foods: recentFoods,
          requests: recentRequests
        }
      }
    });
    
  } catch (error) {
    console.error('Get provider dashboard stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get dashboard stats'
    });
  }
};
