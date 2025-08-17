import FoodTransaction from '../models/FoodTransaction.js';
import Provider from '../models/Provider.js';
import Receiver from '../models/Receiver.js';

// Get user's food transaction history
export const getUserHistory = async (req, res) => {
  try {
    const { userId } = req.query;
    const authenticatedUserId = req.user._id;
    const { 
      page = 1, 
      limit = 10, 
      status, 
      type, // 'provided' or 'received'
      startDate,
      endDate 
    } = req.query;

    // Check if user is requesting their own history or has permission
    if (userId && userId !== authenticatedUserId) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only access your own history'
      });
    }

    const targetUserId = userId || authenticatedUserId;

    // Get user profile to determine if they're a provider or receiver
    const provider = await Provider.findOne({ userId: targetUserId });
    const receiver = await Receiver.findOne({ userId: targetUserId });

    if (!provider && !receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'User profile not found'
      });
    }

    // Build query based on user type and filters
    let query = {};
    
    if (type === 'provided' && provider) {
      // Foods provided by this user
      query.providerId = provider._id;
    } else if (type === 'received' && receiver) {
      // Foods requested/received by this user
      query.requestedBy = receiver._id;
    } else {
      // All transactions involving this user
      const conditions = [];
      if (provider) {
        conditions.push({ providerId: provider._id });
      }
      if (receiver) {
        conditions.push({ requestedBy: receiver._id });
      }
      if (conditions.length > 0) {
        query.$or = conditions;
      }
    }

    // Add status filter
    if (status) {
      query.status = status;
    }

    // Add date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const limitNum = parseInt(limit);

    // Get transactions with pagination
    const transactions = await FoodTransaction.find(query)
      .populate('providerId', 'name location providerType')
      .populate('requestedBy', 'name location')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Get total count for pagination
    const total = await FoodTransaction.countDocuments(query);

    // Calculate statistics
    const stats = await FoodTransaction.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusCounts = stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    // Format response
    const formattedTransactions = transactions.map(transaction => {
      const isProvider = provider && transaction.providerId?._id === provider._id;
      const isReceiver = receiver && transaction.requestedBy === receiver._id;
      
      return {
        ...transaction.toObject(),
        userRole: isProvider ? 'provider' : isReceiver ? 'receiver' : 'unknown',
        isOwnFood: isProvider,
        isRequested: isReceiver
      };
    });

    res.status(200).json({
      status: 'success',
      data: {
        transactions: formattedTransactions,
        pagination: {
          page: parseInt(page),
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
          hasNext: page * limitNum < total,
          hasPrev: page > 1
        },
        statistics: {
          total,
          statusBreakdown: statusCounts,
          providedCount: provider ? await FoodTransaction.countDocuments({ providerId: provider._id }) : 0,
          receivedCount: receiver ? await FoodTransaction.countDocuments({ requestedBy: receiver._id }) : 0
        },
        filters: {
          status,
          type,
          startDate,
          endDate,
          userId: targetUserId
        }
      }
    });

  } catch (error) {
    console.error('Get user history error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get user history'
    });
  }
};

// Get detailed transaction history with logs
export const getTransactionDetails = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const authenticatedUserId = req.user._id;

    // Find the transaction
    const transaction = await FoodTransaction.findById(transactionId)
      .populate('providerId', 'name location providerType userId')
      .populate('requestedBy', 'name location userId');

    if (!transaction) {
      return res.status(404).json({
        status: 'error',
        message: 'Transaction not found'
      });
    }

    // Check if user has permission to view this transaction
    const provider = await Provider.findOne({ userId: authenticatedUserId });
    const receiver = await Receiver.findOne({ userId: authenticatedUserId });

    const isProvider = provider && transaction.providerId?._id === provider._id;
    const isReceiver = receiver && transaction.requestedBy === receiver._id;

    if (!isProvider && !isReceiver) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view this transaction'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        transaction: {
          ...transaction.toObject(),
          userRole: isProvider ? 'provider' : 'receiver',
          isOwnFood: isProvider,
          isRequested: isReceiver
        }
      }
    });

  } catch (error) {
    console.error('Get transaction details error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get transaction details'
    });
  }
};

// Get user's activity summary
export const getUserActivitySummary = async (req, res) => {
  try {
    const { userId } = req.query;
    const authenticatedUserId = req.user._id;

    // Check permissions
    if (userId && userId !== authenticatedUserId) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only access your own activity summary'
      });
    }

    const targetUserId = userId || authenticatedUserId;

    // Get user profiles
    const provider = await Provider.findOne({ userId: targetUserId });
    const receiver = await Receiver.findOne({ userId: targetUserId });

    if (!provider && !receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'User profile not found'
      });
    }

    // Calculate activity summary
    const summary = {
      totalFoodsProvided: 0,
      totalFoodsReceived: 0,
      totalFoodsDelivered: 0,
      totalFoodsCancelled: 0,
      recentActivity: []
    };

    if (provider) {
      summary.totalFoodsProvided = await FoodTransaction.countDocuments({ providerId: provider._id });
      summary.totalFoodsDelivered = await FoodTransaction.countDocuments({ 
        providerId: provider._id, 
        status: 'Delivered' 
      });
    }

    if (receiver) {
      summary.totalFoodsReceived = await FoodTransaction.countDocuments({ 
        requestedBy: receiver._id,
        status: 'Delivered'
      });
    }

    // Get recent activity (last 10 transactions)
    const recentQuery = {};
    const conditions = [];
    if (provider) conditions.push({ providerId: provider._id });
    if (receiver) conditions.push({ requestedBy: receiver._id });
    if (conditions.length > 0) recentQuery.$or = conditions;

    summary.recentActivity = await FoodTransaction.find(recentQuery)
      .populate('providerId', 'name')
      .populate('requestedBy', 'name')
      .sort({ updatedAt: -1 })
      .limit(10)
      .select('name status createdAt updatedAt logs');

    res.status(200).json({
      status: 'success',
      data: summary
    });

  } catch (error) {
    console.error('Get user activity summary error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get activity summary'
    });
  }
};
