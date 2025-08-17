import socketService from '../services/socketService.js';
import Provider from '../models/Provider.js';
import Receiver from '../models/Receiver.js';

// Get Socket.io connection statistics
export const getConnectionStats = async (req, res) => {
  try {
    const stats = {
      totalConnected: socketService.getConnectedUsersCount(),
      providersByLocation: socketService.getProvidersByLocation(),
      timestamp: new Date()
    };

    res.status(200).json({
      status: 'success',
      data: stats
    });

  } catch (error) {
    console.error('Get connection stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get connection statistics'
    });
  }
};

// Check if a user is online
export const checkUserOnline = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const isOnline = socketService.isUserOnline(userId);
    
    res.status(200).json({
      status: 'success',
      data: {
        userId,
        isOnline,
        timestamp: new Date()
      }
    });

  } catch (error) {
    console.error('Check user online error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to check user status'
    });
  }
};

// Send test notification to user
export const sendTestNotification = async (req, res) => {
  try {
    const { userId } = req.params;
    const { message, type = 'test' } = req.body;
    
    // Check if user is admin
    if (req.user.userType !== 'Admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Admin access required'
      });
    }
    
    const sent = socketService.sendToUser(userId, 'test_notification', {
      message,
      type,
      from: 'Admin',
      timestamp: new Date()
    });
    
    res.status(200).json({
      status: 'success',
      message: sent ? 'Notification sent successfully' : 'User not online',
      data: {
        userId,
        sent,
        timestamp: new Date()
      }
    });

  } catch (error) {
    console.error('Send test notification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to send test notification'
    });
  }
};

// Broadcast announcement to all users
export const broadcastAnnouncement = async (req, res) => {
  try {
    const { message, userType, location } = req.body;
    
    // Check if user is admin
    if (req.user.userType !== 'Admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Admin access required'
      });
    }
    
    const announcement = {
      message,
      from: 'FoodShare Admin',
      timestamp: new Date(),
      type: 'announcement'
    };
    
    if (userType) {
      // Send to specific user type
      socketService.sendToUserType(userType, 'announcement', announcement);
    } else if (location) {
      // Send to specific location
      socketService.sendToLocation(location, 'announcement', announcement);
    } else {
      // Send to all users
      socketService.sendToUserType('Provider', 'announcement', announcement);
      socketService.sendToUserType('Receiver', 'announcement', announcement);
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Announcement broadcasted successfully',
      data: {
        announcement,
        targetUserType: userType,
        targetLocation: location
      }
    });

  } catch (error) {
    console.error('Broadcast announcement error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to broadcast announcement'
    });
  }
};

// Get online providers in a location
export const getOnlineProvidersInLocation = async (req, res) => {
  try {
    const { location } = req.params;
    
    const providersByLocation = socketService.getProvidersByLocation();
    const onlineCount = providersByLocation[location] || 0;
    
    res.status(200).json({
      status: 'success',
      data: {
        location,
        onlineProviders: onlineCount,
        timestamp: new Date()
      }
    });

  } catch (error) {
    console.error('Get online providers error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get online providers'
    });
  }
};

// Send urgent notification to providers in location
export const sendUrgentNotification = async (req, res) => {
  try {
    const { location } = req.params;
    const { message, requestId } = req.body;
    
    // Check if user is receiver or admin
    if (req.user.userType !== 'Receiver' && req.user.userType !== 'Admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Only receivers can send urgent notifications'
      });
    }
    
    const urgentNotification = {
      type: 'urgent_request',
      message,
      requestId,
      location,
      from: req.user.userType === 'Admin' ? 'Admin' : 'Receiver',
      timestamp: new Date(),
      priority: 'high'
    };
    
    // Send to providers in the location
    socketService.sendToLocation(location, 'urgent_notification', urgentNotification);
    
    // Also send to all online providers as backup
    socketService.sendToUserType('Provider', 'urgent_backup', urgentNotification);
    
    res.status(200).json({
      status: 'success',
      message: 'Urgent notification sent to providers',
      data: urgentNotification
    });

  } catch (error) {
    console.error('Send urgent notification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to send urgent notification'
    });
  }
};

// Get real-time dashboard data
export const getDashboardData = async (req, res) => {
  try {
    const connectionStats = {
      totalConnected: socketService.getConnectedUsersCount(),
      providersByLocation: socketService.getProvidersByLocation()
    };
    
    // Get additional stats from database
    const totalProviders = await Provider.countDocuments({ isActive: true });
    const totalReceivers = await Receiver.countDocuments({ isActive: true });
    
    const dashboardData = {
      realTime: {
        ...connectionStats,
        timestamp: new Date()
      },
      totals: {
        totalProviders,
        totalReceivers,
        totalUsers: totalProviders + totalReceivers
      },
      onlineRates: {
        providerOnlineRate: totalProviders > 0 ? 
          ((Object.values(connectionStats.providersByLocation).reduce((a, b) => a + b, 0) / totalProviders) * 100).toFixed(1) : 0
      }
    };
    
    res.status(200).json({
      status: 'success',
      data: dashboardData
    });

  } catch (error) {
    console.error('Get dashboard data error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get dashboard data'
    });
  }
};

// Send notification when provider comes online
export const notifyProviderOnline = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Check if user is provider
    if (req.user.userType !== 'Provider') {
      return res.status(403).json({
        status: 'error',
        message: 'Only providers can use this endpoint'
      });
    }
    
    const provider = await Provider.findOne({ userId });
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found'
      });
    }
    
    // Send notification to receivers in the same location
    if (provider.location) {
      socketService.sendToLocation(provider.location, 'provider_online', {
        providerId: provider._id,
        providerName: provider.name,
        location: provider.location,
        timestamp: new Date()
      });
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Online status broadcasted to receivers',
      data: {
        providerId: provider._id,
        location: provider.location
      }
    });

  } catch (error) {
    console.error('Notify provider online error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to notify provider online status'
    });
  }
};
