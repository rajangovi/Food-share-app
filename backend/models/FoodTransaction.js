import mongoose from 'mongoose';
import SequenceService from '../services/sequenceService.js';

const foodSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: function() {
      // This will be set in pre-save middleware
      return undefined;
    }
  },
  name: {
    type: String,
    required: [true, 'Food name is required'],
    trim: true,
    maxlength: [100, 'Food name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Main Course',
      'Snacks',
      'Desserts',
      'Beverages',
      'Fruits',
      'Vegetables',
      'Bakery Items',
      'Other'
    ]
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1']
  },
  availableHours: {
    type: String,
    required: [true, 'Available hours is required'],
    trim: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [200, 'Location cannot exceed 200 characters']
  },
  coordinates: {
    latitude: {
      type: Number,
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    longitude: {
      type: Number,
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    }
  },
  pricing: {
    type: String,
    required: [true, 'Pricing type is required'],
    enum: ['free', 'paid'],
    default: 'free'
  },
  price: {
    type: Number,
    min: [0, 'Price cannot be negative'],
    default: 0,
    required: function() {
      return this.pricing === 'paid';
    }
  },
  providerType: {
    type: String,
    required: [true, 'Provider type is required'],
    enum: ['home', 'hotel']
  },
  status: {
    type: String,
    enum: ['Available', 'Requested', 'Accepted', 'Picked', 'Delivered', 'Cancelled', 'Expired'],
    default: 'Available'
  },
  image: {
    type: String,
    trim: true
  },
  // Delivery options
  canDeliver: {
    type: Boolean,
    default: false
  },
  deliveryRadius: {
    type: Number,
    min: [0, 'Delivery radius cannot be negative'],
    max: [50, 'Delivery radius cannot exceed 50 km'],
    default: 0
  },
  // Provider information
  providerId: {
    type: String,
    ref: 'Provider',
    required: [true, 'Provider ID is required']
  },
  providerPhone: {
    type: String,
    required: [true, 'Provider phone is required']
  },
  providerName: {
    type: String,
    required: [true, 'Provider name is required']
  },
  // Request and delivery tracking
  requestedBy: {
    type: String,
    ref: 'Receiver'
  },
  logs: [{
    oldStatus: {
      type: String,
      default: null
    },
    newStatus: {
      type: String,
      required: true
    },
    remarks: {
      type: String,
      required: true
    },
    loggedAt: {
      type: Date,
      default: Date.now
    },
    loggedBy: {
      type: String,
      required: true
    }
  }],
  createdBy: {
    userId: {
      type: String,
      required: true
    },
    id: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['Provider', 'Receiver'],
      required: true
    },
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    }
  },
  requestedAt: {
    type: Date
  },
  acceptedAt: {
    type: Date
  },
  pickedAt: {
    type: Date
  },
  deliveredAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  cancelledBy: {
    type: String,
    ref: 'User'
  },

  // Expiry tracking
  expiresAt: {
    type: Date,
    default: function() {
      // Default expiry: 24 hours from creation
      return new Date(Date.now() + 24 * 60 * 60 * 1000);
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
foodSchema.index({ providerId: 1 });
foodSchema.index({ status: 1 });
foodSchema.index({ category: 1 });
foodSchema.index({ pricing: 1 });
foodSchema.index({ location: 1 });
foodSchema.index({ createdAt: -1 });
foodSchema.index({ expiresAt: 1 });

// Virtual for time remaining
foodSchema.virtual('timeRemaining').get(function() {
  if (this.status !== 'Available') return null;
  
  const now = new Date();
  const remaining = this.expiresAt - now;
  
  if (remaining <= 0) return 'Expired';
  
  const hours = Math.floor(remaining / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
});

// Virtual for formatted price
foodSchema.virtual('formattedPrice').get(function() {
  if (this.pricing === 'free') return 'Free';
  return `₹${this.price}`;
});

// Instance methods
foodSchema.methods.addLog = function(oldStatus, newStatus, remarks, loggedBy) {
  this.logs.push({
    oldStatus,
    newStatus,
    remarks,
    loggedAt: new Date(),
    loggedBy
  });
  return this;
};

foodSchema.methods.markAsRequested = function(userId, loggedBy, remarks = 'Food requested') {
  const oldStatus = this.status;
  this.status = 'Requested';
  this.requestedBy = userId;
  this.requestedAt = new Date();
  this.addLog(oldStatus, 'Requested', remarks, loggedBy);
  return this.save();
};

foodSchema.methods.markAsAccepted = function(loggedBy, remarks = 'Request accepted') {
  const oldStatus = this.status;
  this.status = 'Accepted';
  this.acceptedAt = new Date();
  this.addLog(oldStatus, 'Accepted', remarks, loggedBy);
  return this.save();
};

foodSchema.methods.markAsPicked = function(loggedBy, remarks = 'Food picked up') {
  const oldStatus = this.status;
  this.status = 'Picked';
  this.pickedAt = new Date();
  this.addLog(oldStatus, 'Picked', remarks, loggedBy);
  return this.save();
};

foodSchema.methods.markAsDelivered = function(loggedBy, remarks = 'Food delivered successfully') {
  const oldStatus = this.status;
  this.status = 'Delivered';
  this.deliveredAt = new Date();
  this.addLog(oldStatus, 'Delivered', remarks, loggedBy);
  return this.save();
};

foodSchema.methods.markAsExpired = function(loggedBy, remarks = 'Food expired') {
  const oldStatus = this.status;
  this.status = 'Expired';
  this.expiredAt = new Date();
  this.addLog(oldStatus, 'Expired', remarks, loggedBy);
  return this.save();
};

// Static methods
foodSchema.statics.findAvailable = function() {
  return this.find({
    status: 'Available',
    expiresAt: { $gt: new Date() }
  }).populate({
    path: 'providerId',
    select: 'name location rating averageRating',
    populate: {
      path: 'userId',
      select: 'phoneNumber'
    }
  });
};

foodSchema.statics.findByProvider = function(providerId) {
  return this.find({ providerId }).sort({ createdAt: -1 });
};

foodSchema.statics.findByCategory = function(category) {
  return this.find({
    category,
    status: 'Available',
    expiresAt: { $gt: new Date() }
  }).populate({
    path: 'providerId',
    select: 'name location rating averageRating',
    populate: {
      path: 'userId',
      select: 'phoneNumber'
    }
  });
};

// Pre-save middleware
foodSchema.pre('save', async function(next) {
  // Generate custom _id for new documents
  if (this.isNew && !this._id) {
    try {
      this._id = await SequenceService.generateSequenceId('foodtransactions');
    } catch (error) {
      return next(error);
    }
  }

  // Auto-expire check
  if (this.status === 'Available' && this.expiresAt <= new Date()) {
    this.status = 'Expired';
  }
  next();
});

const FoodTransaction = mongoose.model('FoodTransaction', foodSchema);

export default FoodTransaction;
