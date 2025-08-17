import mongoose from 'mongoose';
import SequenceService from '../services/sequenceService.js';

const providerSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: function() {
      // This will be set in pre-save middleware
      return undefined;
    }
  },
  userId: {
    type: String,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  name: {
    type: String,
    required: [true, 'Provider name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [200, 'Location cannot exceed 200 characters']
  },
  address: {
    street: {
      type: String,
      trim: true,
      maxlength: [200, 'Street cannot exceed 200 characters']
    },
    city: {
      type: String,
      trim: true,
      maxlength: [100, 'City cannot exceed 100 characters']
    },
    state: {
      type: String,
      trim: true,
      maxlength: [100, 'State cannot exceed 100 characters']
    },
    pincode: {
      type: String,
      trim: true,
      match: [/^\d{6}$/, 'Please enter a valid 6-digit pincode']
    }
  },
  providerType: {
    type: String,
    required: [true, 'Provider type is required'],
    enum: ['home', 'hotel'],
    default: 'home'
  },
  businessName: {
    type: String,
    trim: true,
    maxlength: [150, 'Business name cannot exceed 150 characters'],
    required: function() {
      return this.providerType === 'hotel';
    }
  },
  businessLicense: {
    type: String,
    trim: true,
    required: function() {
      return this.providerType === 'hotel';
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  specialties: [{
    type: String,
    trim: true,
    maxlength: [50, 'Specialty cannot exceed 50 characters']
  }],
  // Operating hours
  operatingHours: {
    monday: { start: String, end: String, closed: { type: Boolean, default: false } },
    tuesday: { start: String, end: String, closed: { type: Boolean, default: false } },
    wednesday: { start: String, end: String, closed: { type: Boolean, default: false } },
    thursday: { start: String, end: String, closed: { type: Boolean, default: false } },
    friday: { start: String, end: String, closed: { type: Boolean, default: false } },
    saturday: { start: String, end: String, closed: { type: Boolean, default: false } },
    sunday: { start: String, end: String, closed: { type: Boolean, default: false } }
  },
  // Statistics
  totalFoodsShared: {
    type: Number,
    default: 0
  },
  totalRequests: {
    type: Number,
    default: 0
  },
  completedRequests: {
    type: Number,
    default: 0
  },
  // Rating system
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  ratingSum: {
    type: Number,
    default: 0
  },
  // Verification status
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDocuments: [{
    type: {
      type: String,
      enum: ['identity', 'address', 'business_license', 'food_safety']
    },
    url: String,
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Profile settings
  isActive: {
    type: Boolean,
    default: true
  },
  acceptingOrders: {
    type: Boolean,
    default: true
  },
  profileImage: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
providerSchema.index({ userId: 1 });
providerSchema.index({ location: 1 });
providerSchema.index({ providerType: 1 });
providerSchema.index({ rating: -1 });
providerSchema.index({ isActive: 1 });
providerSchema.index({ acceptingOrders: 1 });

// Virtuals
providerSchema.virtual('averageRating').get(function() {
  return this.totalRatings > 0 ? (this.ratingSum / this.totalRatings).toFixed(1) : 0;
});

providerSchema.virtual('completionRate').get(function() {
  return this.totalRequests > 0 ? ((this.completedRequests / this.totalRequests) * 100).toFixed(1) : 0;
});

// Instance methods
providerSchema.methods.addRating = function(rating) {
  this.ratingSum += rating;
  this.totalRatings += 1;
  this.rating = this.ratingSum / this.totalRatings;
  return this.save();
};

providerSchema.methods.incrementFoodShared = function() {
  this.totalFoodsShared += 1;
  return this.save();
};

providerSchema.methods.incrementRequests = function() {
  this.totalRequests += 1;
  return this.save();
};

providerSchema.methods.incrementCompleted = function() {
  this.completedRequests += 1;
  return this.save();
};

// Static methods
providerSchema.statics.findActive = function() {
  return this.find({ isActive: true, acceptingOrders: true })
    .populate('userId', 'phoneNumber isActive');
};

providerSchema.statics.findByLocation = function(location) {
  return this.find({ 
    location: new RegExp(location, 'i'),
    isActive: true,
    acceptingOrders: true
  }).populate('userId', 'phoneNumber');
};

providerSchema.statics.findTopRated = function(limit = 10) {
  return this.find({ isActive: true, acceptingOrders: true })
    .sort({ rating: -1, totalRatings: -1 })
    .limit(limit)
    .populate('userId', 'phoneNumber');
};

// Pre-save middleware to generate custom _id
providerSchema.pre('save', async function(next) {
  if (this.isNew && !this._id) {
    try {
      this._id = await SequenceService.generateSequenceId('providers');
    } catch (error) {
      return next(error);
    }
  }
  next();
});

const Provider = mongoose.model('Provider', providerSchema);

export default Provider;
