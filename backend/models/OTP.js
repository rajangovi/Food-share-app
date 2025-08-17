import mongoose from 'mongoose';
import SequenceService from '../services/sequenceService.js';

const otpSchema = new mongoose.Schema({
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
  otp: {
    type: String,
    required: [true, 'OTP is required'],
    length: [6, 'OTP must be 6 digits']
  },
  purpose: {
    type: String,
    required: [true, 'OTP purpose is required'],
    enum: ['registration', 'login', 'password_reset', 'phone_verification'],
    default: 'login'
  },
  userType: {
    type: String,
    enum: ['Provider', 'Receiver'],
    required: function() {
      return this.purpose === 'registration';
    }
  },
  // OTP status
  isUsed: {
    type: Boolean,
    default: false
  },
  isExpired: {
    type: Boolean,
    default: false
  },
  attempts: {
    type: Number,
    default: 0,
    max: [3, 'Maximum 3 attempts allowed']
  },
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 300 // OTP expires in 5 minutes (300 seconds)
  },
  usedAt: {
    type: Date
  },
  // Request tracking
  ipAddress: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String,
    trim: true
  },
  // Rate limiting
  dailyCount: {
    type: Number,
    default: 1
  },
  lastRequestDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
otpSchema.index({ phoneNumber: 1 });
otpSchema.index({ otp: 1 });
otpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 300 }); // Auto-delete after 5 minutes
otpSchema.index({ phoneNumber: 1, purpose: 1 });
otpSchema.index({ isUsed: 1 });

// Instance methods
otpSchema.methods.verify = function(inputOtp) {
  // Check if OTP is already used
  if (this.isUsed) {
    return { success: false, message: 'OTP already used' };
  }
  
  // Check if OTP is expired
  if (this.isExpired || Date.now() > this.createdAt.getTime() + 300000) { // 5 minutes
    this.isExpired = true;
    this.save();
    return { success: false, message: 'OTP expired' };
  }
  
  // Increment attempts
  this.attempts += 1;
  
  // Check max attempts
  if (this.attempts > 3) {
    this.isExpired = true;
    this.save();
    return { success: false, message: 'Maximum attempts exceeded' };
  }
  
  // Verify OTP
  if (this.otp === inputOtp) {
    this.isUsed = true;
    this.usedAt = new Date();
    this.save();
    return { success: true, message: 'OTP verified successfully' };
  } else {
    this.save();
    return { 
      success: false, 
      message: `Invalid OTP. ${3 - this.attempts} attempts remaining` 
    };
  }
};

otpSchema.methods.markAsExpired = function() {
  this.isExpired = true;
  return this.save();
};

// Static methods
otpSchema.statics.generateOTP = function() {
  // For demo purposes, return fixed OTP
  if (process.env.NODE_ENV === 'development') {
    return process.env.DEMO_OTP || '123456';
  }
  
  // Generate random 6-digit OTP for production
  return Math.floor(100000 + Math.random() * 900000).toString();
};

otpSchema.statics.createOTP = async function(phoneNumber, purpose = 'login', userType = null, requestInfo = {}) {
  try {
    // Check daily limit (max 5 OTPs per day per phone number)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dailyCount = await this.countDocuments({
      phoneNumber,
      createdAt: { $gte: today }
    });
    
    if (dailyCount >= 5) {
      return { 
        success: false, 
        message: 'Daily OTP limit exceeded. Please try again tomorrow.' 
      };
    }
    
    // Invalidate any existing OTPs for this phone number and purpose
    await this.updateMany(
      { phoneNumber, purpose, isUsed: false },
      { isExpired: true }
    );
    
    // Generate new OTP
    const otpCode = this.generateOTP();
    
    // Create new OTP record
    const otpRecord = new this({
      phoneNumber,
      otp: otpCode,
      purpose,
      userType,
      ipAddress: requestInfo.ipAddress,
      userAgent: requestInfo.userAgent,
      dailyCount: dailyCount + 1
    });
    
    await otpRecord.save();
    
    return {
      success: true,
      message: 'OTP sent successfully',
      otpId: otpRecord._id,
      expiresIn: 300 // 5 minutes in seconds
    };
    
  } catch (error) {
    console.error('Error creating OTP:', error);
    return {
      success: false,
      message: 'Failed to generate OTP'
    };
  }
};

otpSchema.statics.verifyOTP = async function(phoneNumber, inputOtp, purpose = 'login') {
  try {
    // Find the latest unused OTP for this phone number and purpose
    const otpRecord = await this.findOne({
      phoneNumber,
      purpose,
      isUsed: false,
      isExpired: false
    }).sort({ createdAt: -1 });
    
    if (!otpRecord) {
      return {
        success: false,
        message: 'No valid OTP found. Please request a new OTP.'
      };
    }
    
    // Verify the OTP
    return otpRecord.verify(inputOtp);
    
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return {
      success: false,
      message: 'OTP verification failed'
    };
  }
};

otpSchema.statics.cleanupExpired = async function() {
  try {
    const result = await this.deleteMany({
      $or: [
        { isExpired: true },
        { createdAt: { $lt: new Date(Date.now() - 300000) } } // Older than 5 minutes
      ]
    });
    
    console.log(`Cleaned up ${result.deletedCount} expired OTP records`);
    return result;
  } catch (error) {
    console.error('Error cleaning up expired OTPs:', error);
  }
};

// Pre-save middleware
otpSchema.pre('save', async function(next) {
  // Generate custom _id for new documents
  if (this.isNew && !this._id) {
    try {
      this._id = await SequenceService.generateSequenceId('otps');
    } catch (error) {
      return next(error);
    }
  }

  // Auto-expire if older than 5 minutes
  if (Date.now() > this.createdAt.getTime() + 300000) {
    this.isExpired = true;
  }
  next();
});

const OTP = mongoose.model('OTP', otpSchema);

export default OTP;
