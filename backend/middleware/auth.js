import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import Receiver from '../models/Receiver.js';

// Middleware to verify JWT token
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Access token required'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if it's an access token
    if (decoded.type !== 'access') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token type'
      });
    }

    // Validate token structure
    if (!decoded.userId || !decoded.userType || !decoded.phoneNumber || !decoded.userCode) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token structure'
      });
    }

    // Validate userCode format (should be userId + phoneNumber)
    const expectedUserCode = `${decoded.userId}${decoded.phoneNumber}`;
    if (decoded.userCode !== expectedUserCode) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token signature'
      });
    }

    // Find user with specific userType
    const user = await User.findByPhoneAndType(decoded.phoneNumber, decoded.userType);
    if (!user || !user.isActive || user._id !== decoded.userId) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token or user not found'
      });
    }

    // Add user and token data to request object
    req.user = user;
    req.tokenData = {
      userId: decoded.userId,
      userType: decoded.userType,
      phoneNumber: decoded.phoneNumber,
      userCode: decoded.userCode,
      issuedAt: decoded.iat
    };
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Token expired'
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Authentication failed'
    });
  }
};

// Middleware to check if user is a provider
export const requireProvider = async (req, res, next) => {
  try {
    if (req.user.userType !== 'Provider') {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied. Provider account required.'
      });
    }

    // Check if provider profile exists
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) {
      return res.status(404).json({
        status: 'error',
        message: 'Provider profile not found. Please complete your profile.'
      });
    }

    req.provider = provider;
    next();
  } catch (error) {
    console.error('Provider middleware error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Authorization failed'
    });
  }
};

// Middleware to check if user is a receiver
export const requireReceiver = async (req, res, next) => {
  try {
    if (req.user.userType !== 'Receiver') {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied. Receiver account required.'
      });
    }

    // Check if receiver profile exists
    const receiver = await Receiver.findOne({ userId: req.user._id });
    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'Receiver profile not found. Please complete your profile.'
      });
    }

    req.receiver = receiver;
    next();
  } catch (error) {
    console.error('Receiver middleware error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Authorization failed'
    });
  }
};

// Middleware to check if user owns the resource
export const requireOwnership = (resourceField = 'userId') => {
  return (req, res, next) => {
    const resourceUserId = req.params[resourceField] || req.body[resourceField];
    
    if (resourceUserId && resourceUserId !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied. You can only access your own resources.'
      });
    }
    next();
  };
};

// Optional authentication - doesn't fail if no token
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Validate token structure
      if (decoded.userId && decoded.userType && decoded.phoneNumber && decoded.userCode) {
        // Validate userCode
        const expectedUserCode = `${decoded.userId}${decoded.phoneNumber}`;
        if (decoded.userCode === expectedUserCode) {
          const user = await User.findByPhoneAndType(decoded.phoneNumber, decoded.userType);

          if (user && user.isActive && user._id === decoded.userId) {
            req.user = user;
            req.tokenData = {
              userId: decoded.userId,
              userType: decoded.userType,
              phoneNumber: decoded.phoneNumber,
              userCode: decoded.userCode,
              issuedAt: decoded.iat
            };
          }
        }
      }
    }

    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

// Middleware to require admin role
export const requireAdmin = (req, res, next) => {
  if (req.user.userType !== 'Admin') {
    return res.status(403).json({
      status: 'error',
      message: 'Admin access required'
    });
  }
  next();
};
