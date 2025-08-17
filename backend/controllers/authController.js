import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import Receiver from '../models/Receiver.js';
import OTP from '../models/OTP.js';

// Generate JWT tokens
const generateTokens = (userId, userType, phoneNumber) => {
  const userCode = `${userId}${phoneNumber}`;

  const tokenPayload = {
    userId,
    userType,
    phoneNumber,
    userCode,
    iat: Math.floor(Date.now() / 1000)
  };

  const accessToken = jwt.sign(
    { ...tokenPayload, type: 'access' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.NODE_ENV === 'development' ? '24h' : '15m' }
  );

  const refreshToken = jwt.sign(
    { ...tokenPayload, type: 'refresh' },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
};

// Send OTP
export const sendOTP = async (req, res) => {
  try {
    const { phoneNumber, purpose = 'login', userType } = req.body;
    
    // Validate input
    if (!phoneNumber || !/^\d{10}$/.test(phoneNumber)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid 10-digit phone number'
      });
    }
    
    if (purpose === 'registration' && !userType) {
      return res.status(400).json({
        status: 'error',
        message: 'User type is required for registration'
      });
    }
    
    // For registration, check if user already exists with this phone number and user type
    if (purpose === 'registration') {
      const existingUser = await User.checkPhoneNumberExists(phoneNumber, userType);
      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: `Phone number already registered as ${userType}`
        });
      }
    }
    
    // For login, check if user exists (if userType provided, check specific type)
    if (purpose === 'login') {
      if (userType) {
        // Check for specific user type
        const existingUser = await User.findByPhoneAndType(phoneNumber, userType);
        if (!existingUser) {
          return res.status(404).json({
            status: 'error',
            message: `No ${userType} account found with this phone number. Please register first.`
          });
        }
      } else {
        // Check if any account exists with this phone number
        const existingUsers = await User.findByPhoneNumber(phoneNumber);
        if (existingUsers.length === 0) {
          return res.status(404).json({
            status: 'error',
            message: 'No account found with this phone number. Please register first.'
          });
        }

        // If multiple accounts exist, ask user to specify type
        if (existingUsers.length > 1) {
          return res.status(400).json({
            status: 'error',
            message: 'Multiple accounts found. Please specify userType (Provider or Receiver).',
            data: {
              availableTypes: existingUsers.map(user => user.userType)
            }
          });
        }
      }
    }
    
    // Get request info for tracking
    const requestInfo = {
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent')
    };
    
    // Create OTP
    const otpResult = await OTP.createOTP(phoneNumber, purpose, userType, requestInfo);
    
    if (!otpResult.success) {
      return res.status(400).json({
        status: 'error',
        message: otpResult.message
      });
    }
    
    // In production, send SMS here
    // For demo, return success
    res.status(200).json({
      status: 'success',
      message: 'OTP sent successfully',
      data: {
        phoneNumber,
        expiresIn: otpResult.expiresIn,
        ...(process.env.NODE_ENV === 'development' && { 
          otp: process.env.DEMO_OTP || '123456' 
        })
      }
    });
    
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to send OTP'
    });
  }
};

// Verify OTP and login/register
export const verifyOTP = async (req, res) => {
  try {
    const { phoneNumber, otp, purpose = 'login', userType, profileData = {} } = req.body;
    
    // Validate input
    if (!phoneNumber || !otp) {
      return res.status(400).json({
        status: 'error',
        message: 'Phone number and OTP are required'
      });
    }
    
    // Verify OTP
    const otpResult = await OTP.verifyOTP(phoneNumber, otp, purpose);
    
    if (!otpResult.success) {
      return res.status(400).json({
        status: 'error',
        message: otpResult.message
      });
    }
    
    let user;
    let profile;
    
    if (purpose === 'registration') {
      // Create new user
      user = new User({
        phoneNumber,
        userType,
        isVerified: true,
        verifiedAt: new Date()
      });
      await user.save();
      
      // Create profile based on user type
      if (userType === 'Provider') {
        // Validate required fields for hotel providers
        const providerType = profileData.providerType || 'home';
        if (providerType === 'hotel') {
          if (!profileData.businessName) {
            return res.status(400).json({
              status: 'error',
              message: 'Business name is required for hotel providers'
            });
          }
          if (!profileData.businessLicense) {
            return res.status(400).json({
              status: 'error',
              message: 'Business license is required for hotel providers'
            });
          }
        }

        profile = new Provider({
          userId: user._id,
          name: profileData.name || '',
          location: profileData.location || '',
          providerType: providerType,
          ...profileData
        });
      } else {
        profile = new Receiver({
          userId: user._id,
          name: profileData.name || '',
          location: profileData.location || '',
          ...profileData
        });
      }
      await profile.save();
      
    } else {
      // Login existing user
      if (userType) {
        // Login specific user type
        user = await User.findByPhoneAndType(phoneNumber, userType);
        if (!user) {
          return res.status(404).json({
            status: 'error',
            message: `No ${userType} account found with this phone number`
          });
        }
      } else {
        // Find any user with this phone number
        const users = await User.findByPhoneNumber(phoneNumber);
        if (users.length === 0) {
          return res.status(404).json({
            status: 'error',
            message: 'No account found with this phone number'
          });
        }

        // If multiple accounts, return error asking for userType
        if (users.length > 1) {
          return res.status(400).json({
            status: 'error',
            message: 'Multiple accounts found. Please specify userType.',
            data: {
              availableTypes: users.map(u => u.userType)
            }
          });
        }

        user = users[0];
      }
      
      // Get profile
      if (user.userType === 'Provider') {
        profile = await Provider.findOne({ userId: user._id });
      } else {
        profile = await Receiver.findOne({ userId: user._id });
      }
    }
    
    // Update last login
    await user.updateLastLogin();

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id, user.userType, user.phoneNumber);
    
    // Store refresh token
    const deviceInfo = req.get('User-Agent') || 'Unknown Device';
    await user.addRefreshToken(refreshToken, deviceInfo);
    
    // Prepare response data
    const userCode = `${user._id}${user.phoneNumber}`;
    const responseData = {
      user: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        userType: user.userType,
        userCode: userCode,
        isVerified: user.isVerified,
        lastLogin: user.lastLogin
      },
      profile: profile ? {
        id: profile._id,
        name: profile.name,
        location: profile.location,
        ...(user.userType === 'Provider' && {
          providerType: profile.providerType,
          rating: profile.averageRating,
          totalFoodsShared: profile.totalFoodsShared
        }),
        ...(user.userType === 'Receiver' && {
          totalFoodsReceived: profile.totalFoodsReceived,
          dietaryPreferences: profile.dietaryPreferences
        })
      } : null,
      tokens: {
        accessToken,
        refreshToken
      }
    };
    
    res.status(200).json({
      status: 'success',
      message: purpose === 'registration' ? 'Registration successful' : 'Login successful',
      data: responseData
    });
    
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Authentication failed'
    });
  }
};

// Refresh token
export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({
        status: 'error',
        message: 'Refresh token required'
      });
    }
    
    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

    // Validate token structure
    if (!decoded.userId || !decoded.userType || !decoded.phoneNumber || !decoded.userCode) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token structure'
      });
    }

    // Validate userCode
    const expectedUserCode = `${decoded.userId}${decoded.phoneNumber}`;
    if (decoded.userCode !== expectedUserCode) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token signature'
      });
    }

    // Find user with this refresh token
    const user = await User.findByToken(refreshToken);
    if (!user || !user.isActive || user._id !== decoded.userId || user.userType !== decoded.userType) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid refresh token'
      });
    }
    
    // Generate new tokens
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id, user.userType, user.phoneNumber);
    
    // Replace old refresh token with new one
    await user.removeRefreshToken(refreshToken);
    const deviceInfo = req.get('User-Agent') || 'Unknown Device';
    await user.addRefreshToken(newRefreshToken, deviceInfo);
    
    res.status(200).json({
      status: 'success',
      message: 'Token refreshed successfully',
      data: {
        accessToken,
        refreshToken: newRefreshToken
      }
    });
    
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({
      status: 'error',
      message: 'Invalid refresh token'
    });
  }
};

// Logout
export const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const user = req.user; // From auth middleware
    
    if (refreshToken) {
      // Remove specific refresh token
      await user.removeRefreshToken(refreshToken);
    } else {
      // Remove all refresh tokens (logout from all devices)
      await user.clearAllTokens();
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully'
    });
    
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Logout failed'
    });
  }
};

// Get current user
export const getCurrentUser = async (req, res) => {
  try {
    const user = req.user; // From auth middleware

    // Get profile
    let profile;
    if (user.userType === 'Provider') {
      profile = await Provider.findOne({ userId: user._id });
    } else {
      profile = await Receiver.findOne({ userId: user._id });
    }

    const userCode = `${user._id}${user.phoneNumber}`;

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: user._id,
          phoneNumber: user.phoneNumber,
          userType: user.userType,
          userCode: userCode,
          isVerified: user.isVerified,
          lastLogin: user.lastLogin
        },
        profile,
        tokenData: req.tokenData // Include token data from middleware
      }
    });

  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get user data'
    });
  }
};

// Check what account types exist for a phone number
export const checkPhoneNumber = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    // Validate phone number
    if (!phoneNumber || !/^\d{10}$/.test(phoneNumber)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid 10-digit phone number'
      });
    }

    // Find all accounts with this phone number
    const users = await User.findByPhoneNumber(phoneNumber);

    if (users.length === 0) {
      return res.status(200).json({
        status: 'success',
        message: 'Phone number available for registration',
        data: {
          phoneNumber,
          existingAccounts: [],
          availableTypes: ['Provider', 'Receiver'],
          canRegister: true,
          canLogin: false,
          recommendedAction: 'register',
          requiresUserTypeSelection: true
        }
      });
    }

    const existingTypes = users.map(user => user.userType);
    const availableTypes = ['Provider', 'Receiver'].filter(type => !existingTypes.includes(type));

    // Determine recommended action
    let recommendedAction = 'login';
    let requiresUserTypeSelection = false;
    let message = 'Phone number check completed';

    if (existingTypes.length === 1 && availableTypes.length === 1) {
      // One account exists, one can be registered
      message = 'Account found. You can login or register as a different user type.';
      requiresUserTypeSelection = true;
    } else if (existingTypes.length === 1) {
      // Only one account exists
      message = `${existingTypes[0]} account found. You can login.`;
      requiresUserTypeSelection = false;
    } else if (existingTypes.length === 2) {
      // Both account types exist
      message = 'Multiple accounts found. Please select account type to login.';
      requiresUserTypeSelection = true;
    }

    res.status(200).json({
      status: 'success',
      message,
      data: {
        phoneNumber,
        existingAccounts: existingTypes,
        availableTypes,
        canRegister: availableTypes.length > 0,
        canLogin: existingTypes.length > 0,
        recommendedAction,
        requiresUserTypeSelection,
        // Helper flags for frontend
        hasProviderAccount: existingTypes.includes('Provider'),
        hasReceiverAccount: existingTypes.includes('Receiver'),
        canRegisterProvider: availableTypes.includes('Provider'),
        canRegisterReceiver: availableTypes.includes('Receiver')
      }
    });

  } catch (error) {
    console.error('Check phone number error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to check phone number'
    });
  }
};
