import mongoose from 'mongoose';
import SequenceService from '../services/sequenceService.js';

const userSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: function() {
      // This will be set in pre-save middleware
      return undefined;
    }
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^\d{10}$/, 'Please enter a valid 10-digit phone number']
  },
  userType: {
    type: String,
    required: [true, 'User type is required'],
    enum: ['Provider', 'Receiver'],
    default: 'Receiver'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  // JWT Token management
  refreshTokens: [{
    token: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: '7d' // Auto-delete after 7 days
    },
    deviceInfo: {
      type: String,
      default: 'Unknown Device'
    }
  }],
  // Account verification
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
userSchema.index({ phoneNumber: 1, userType: 1 }, { unique: true }); // Compound unique index
userSchema.index({ phoneNumber: 1 });
userSchema.index({ userType: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ 'refreshTokens.token': 1 });

// Instance methods
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save();
};

userSchema.methods.addRefreshToken = function(token, deviceInfo = 'Unknown Device') {
  this.refreshTokens.push({
    token,
    deviceInfo,
    createdAt: new Date()
  });

  // Keep only last 5 tokens per user
  if (this.refreshTokens.length > 5) {
    this.refreshTokens = this.refreshTokens.slice(-5);
  }

  return this.save();
};

userSchema.methods.removeRefreshToken = function(token) {
  this.refreshTokens = this.refreshTokens.filter(t => t.token !== token);
  return this.save();
};

userSchema.methods.clearAllTokens = function() {
  this.refreshTokens = [];
  return this.save();
};

userSchema.methods.verifyAccount = function() {
  this.isVerified = true;
  this.verifiedAt = new Date();
  return this.save();
};

// Static methods
userSchema.statics.findByPhoneNumber = function(phoneNumber) {
  return this.find({ phoneNumber, isActive: true });
};

userSchema.statics.findByPhoneAndType = function(phoneNumber, userType) {
  return this.findOne({ phoneNumber, userType, isActive: true });
};

userSchema.statics.checkPhoneNumberExists = function(phoneNumber, userType) {
  return this.findOne({ phoneNumber, userType });
};

// Static methods
userSchema.statics.findByUserType = function(userType) {
  return this.find({ userType, isActive: true });
};

userSchema.statics.findByToken = function(token) {
  return this.findOne({ 'refreshTokens.token': token });
};

// Pre-save middleware to generate custom _id
userSchema.pre('save', async function(next) {
  if (this.isNew && !this._id) {
    try {
      this._id = await SequenceService.generateSequenceId('users');
    } catch (error) {
      return next(error);
    }
  }
  next();
});

const User = mongoose.model('User', userSchema);

export default User;
