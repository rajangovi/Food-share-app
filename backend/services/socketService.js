import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import Receiver from '../models/Receiver.js';

class SocketService {
  constructor() {
    this.io = null;
    this.connectedUsers = new Map(); // userId -> { socketId, userType, location }
    this.providersByLocation = new Map(); // location -> Set of providerIds
  }

  /**
   * Initialize Socket.io server
   * @param {Object} server - HTTP server instance
   */
  initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true
      },
      transports: ['websocket', 'polling']
    });

    this.setupMiddleware();
    this.setupEventHandlers();
    
    console.log('🔌 Socket.io server initialized');
  }

  /**
   * Setup authentication middleware
   */
  setupMiddleware() {
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
        
        if (!token) {
          return next(new Error('Authentication token required'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Validate token structure
        if (!decoded.userId || !decoded.userType || !decoded.phoneNumber || !decoded.userCode) {
          return next(new Error('Invalid token structure'));
        }

        // Validate userCode
        const expectedUserCode = `${decoded.userId}${decoded.phoneNumber}`;
        if (decoded.userCode !== expectedUserCode) {
          return next(new Error('Invalid token signature'));
        }

        const user = await User.findByPhoneAndType(decoded.phoneNumber, decoded.userType).select('-refreshTokens');

        if (!user || !user.isActive || user._id !== decoded.userId) {
          return next(new Error('Invalid or inactive user'));
        }

        // Get user profile based on type
        let profile = null;
        if (user.userType === 'Provider') {
          profile = await Provider.findOne({ userId: user._id });
        } else if (user.userType === 'Receiver') {
          profile = await Receiver.findOne({ userId: user._id });
        }

        socket.userId = user._id;
        socket.userType = user.userType;
        socket.phoneNumber = user.phoneNumber;
        socket.userCode = decoded.userCode;
        socket.profile = profile;
        socket.location = profile?.location || 'Unknown';

        next();
      } catch (error) {
        console.error('Socket authentication error:', error);
        next(new Error('Authentication failed'));
      }
    });
  }

  /**
   * Setup event handlers
   */
  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      this.handleConnection(socket);
      
      socket.on('disconnect', () => {
        this.handleDisconnection(socket);
      });

      socket.on('join_location', (location) => {
        this.handleJoinLocation(socket, location);
      });

      socket.on('leave_location', (location) => {
        this.handleLeaveLocation(socket, location);
      });

      socket.on('provider_online', () => {
        this.handleProviderOnline(socket);
      });

      socket.on('provider_offline', () => {
        this.handleProviderOffline(socket);
      });

      socket.on('request_response', (data) => {
        this.handleRequestResponse(socket, data);
      });

      socket.on('request_accepted', (data) => {
        this.handleRequestAccepted(socket, data);
      });

      socket.on('request_fulfilled', (data) => {
        this.handleRequestFulfilled(socket, data);
      });
    });
  }

  /**
   * Handle new connection
   */
  handleConnection(socket) {
    const userInfo = {
      socketId: socket.id,
      userType: socket.userType,
      location: socket.location,
      connectedAt: new Date()
    };

    this.connectedUsers.set(socket.userId, userInfo);

    // Join user to their location room
    if (socket.location && socket.location !== 'Unknown') {
      socket.join(`location:${socket.location.toLowerCase()}`);
      
      // Track providers by location
      if (socket.userType === 'Provider') {
        if (!this.providersByLocation.has(socket.location)) {
          this.providersByLocation.set(socket.location, new Set());
        }
        this.providersByLocation.get(socket.location).add(socket.userId);
      }
    }

    // Join user type room
    socket.join(`userType:${socket.userType}`);

    console.log(`🔌 User connected: ${socket.userId} (${socket.userType}) from ${socket.location}`);

    // Send welcome message
    socket.emit('connected', {
      message: 'Connected to FoodShare notifications',
      userId: socket.userId,
      userType: socket.userType,
      location: socket.location
    });

    // Send connection stats to user
    this.sendConnectionStats(socket);
  }

  /**
   * Handle disconnection
   */
  handleDisconnection(socket) {
    this.connectedUsers.delete(socket.userId);

    // Remove from location tracking
    if (socket.userType === 'Provider' && socket.location) {
      const locationProviders = this.providersByLocation.get(socket.location);
      if (locationProviders) {
        locationProviders.delete(socket.userId);
        if (locationProviders.size === 0) {
          this.providersByLocation.delete(socket.location);
        }
      }
    }

    console.log(`🔌 User disconnected: ${socket.userId} (${socket.userType})`);
  }

  /**
   * Handle joining location room
   */
  handleJoinLocation(socket, location) {
    if (location && typeof location === 'string') {
      socket.join(`location:${location.toLowerCase()}`);
      socket.location = location;
      
      // Update user info
      const userInfo = this.connectedUsers.get(socket.userId);
      if (userInfo) {
        userInfo.location = location;
      }

      socket.emit('location_joined', { location });
      console.log(`📍 User ${socket.userId} joined location: ${location}`);
    }
  }

  /**
   * Handle leaving location room
   */
  handleLeaveLocation(socket, location) {
    if (location && typeof location === 'string') {
      socket.leave(`location:${location.toLowerCase()}`);
      socket.emit('location_left', { location });
      console.log(`📍 User ${socket.userId} left location: ${location}`);
    }
  }

  /**
   * Handle provider coming online
   */
  handleProviderOnline(socket) {
    if (socket.userType === 'Provider') {
      socket.join('providers:online');
      socket.emit('provider_status_updated', { status: 'online' });
      console.log(`🟢 Provider ${socket.userId} is now online`);
    }
  }

  /**
   * Handle provider going offline
   */
  handleProviderOffline(socket) {
    if (socket.userType === 'Provider') {
      socket.leave('providers:online');
      socket.emit('provider_status_updated', { status: 'offline' });
      console.log(`🔴 Provider ${socket.userId} is now offline`);
    }
  }

  /**
   * Handle request response from provider
   */
  handleRequestResponse(socket, data) {
    const { requestId, receiverId, message } = data;
    
    // Notify the receiver about the response
    this.sendToUser(receiverId, 'new_response', {
      requestId,
      providerId: socket.userId,
      providerName: socket.profile?.name,
      message,
      timestamp: new Date()
    });

    console.log(`📨 Provider ${socket.userId} responded to request ${requestId}`);
  }

  /**
   * Handle request acceptance
   */
  handleRequestAccepted(socket, data) {
    const { requestId, providerId } = data;
    
    // Notify the provider about acceptance
    this.sendToUser(providerId, 'request_accepted', {
      requestId,
      receiverId: socket.userId,
      receiverName: socket.profile?.name,
      timestamp: new Date()
    });

    console.log(`✅ Receiver ${socket.userId} accepted provider ${providerId} for request ${requestId}`);
  }

  /**
   * Handle request fulfillment
   */
  handleRequestFulfilled(socket, data) {
    const { requestId, otherUserId } = data;
    
    // Notify the other party about fulfillment
    this.sendToUser(otherUserId, 'request_fulfilled', {
      requestId,
      fulfilledBy: socket.userId,
      timestamp: new Date()
    });

    console.log(`🎉 Request ${requestId} fulfilled by ${socket.userId}`);
  }

  /**
   * Send connection statistics
   */
  sendConnectionStats(socket) {
    const stats = {
      totalConnected: this.connectedUsers.size,
      providersByLocation: Object.fromEntries(
        Array.from(this.providersByLocation.entries()).map(([location, providers]) => [
          location,
          providers.size
        ])
      )
    };

    socket.emit('connection_stats', stats);
  }

  /**
   * Broadcast new food request to providers
   */
  broadcastNewFoodRequest(foodRequest) {
    if (!this.io) return;

    const notification = {
      type: 'new_food_request',
      requestId: foodRequest._id,
      title: foodRequest.title,
      description: foodRequest.description,
      numberOfPeople: foodRequest.numberOfPeople,
      location: foodRequest.location,
      urgency: foodRequest.urgency,
      neededBy: foodRequest.neededBy,
      receiverName: foodRequest.receiverName,
      dietaryRestrictions: foodRequest.dietaryRestrictions,
      preferredCategories: foodRequest.preferredCategories,
      timestamp: new Date()
    };

    // Send to all online providers
    this.io.to('userType:Provider').emit('new_food_request', notification);

    // Send to providers in the same location with higher priority
    if (foodRequest.location) {
      this.io.to(`location:${foodRequest.location.toLowerCase()}`).emit('priority_food_request', {
        ...notification,
        priority: true,
        reason: 'Same location'
      });
    }

    console.log(`📢 Broadcasted new food request ${foodRequest._id} to providers`);
  }

  /**
   * Send notification to specific user
   */
  sendToUser(userId, event, data) {
    const userInfo = this.connectedUsers.get(userId);
    if (userInfo) {
      this.io.to(userInfo.socketId).emit(event, data);
      return true;
    }
    return false;
  }

  /**
   * Send notification to all users of a specific type
   */
  sendToUserType(userType, event, data) {
    this.io.to(`userType:${userType}`).emit(event, data);
  }

  /**
   * Send notification to users in a specific location
   */
  sendToLocation(location, event, data) {
    this.io.to(`location:${location.toLowerCase()}`).emit(event, data);
  }

  /**
   * Get connected users count
   */
  getConnectedUsersCount() {
    return this.connectedUsers.size;
  }

  /**
   * Get connected providers by location
   */
  getProvidersByLocation() {
    return Object.fromEntries(
      Array.from(this.providersByLocation.entries()).map(([location, providers]) => [
        location,
        providers.size
      ])
    );
  }

  /**
   * Check if user is online
   */
  isUserOnline(userId) {
    return this.connectedUsers.has(userId);
  }
}

// Export singleton instance
const socketService = new SocketService();
export default socketService;
