import mongoose from 'mongoose';
import SequenceService from '../services/sequenceService.js';

const receiverSchema = new mongoose.Schema({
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
    required: [true, 'Receiver name is required'],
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
  // Personal information
  age: {
    type: Number,
    min: [13, 'Age must be at least 13'],
    max: [120, 'Age cannot exceed 120']
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer_not_to_say']
  },
  // Dietary preferences
  dietaryPreferences: {
    vegetarian: { type: Boolean, default: false },
    vegan: { type: Boolean, default: false },
    glutenFree: { type: Boolean, default: false },
    dairyFree: { type: Boolean, default: false },
    nutFree: { type: Boolean, default: false },
    halal: { type: Boolean, default: false },
    kosher: { type: Boolean, default: false }
  },
  allergies: [{
    type: String,
    trim: true,
    maxlength: [50, 'Allergy cannot exceed 50 characters']
  }],
  // Food preferences
  preferredCategories: [{
    type: String,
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
  }],
  // Statistics
  totalFoodsReceived: {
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
  cancelledRequests: {
    type: Number,
    default: 0
  },
  totalFoodRequests: {
    type: Number,
    default: 0,
    min: 0
  },
  fulfilledFoodRequests: {
    type: Number,
    default: 0,
    min: 0
  },
  // Rating given to providers
  ratingsGiven: {
    type: Number,
    default: 0
  },
  // Receiver rating (based on provider feedback)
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
      enum: ['identity', 'address']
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
  acceptingRecommendations: {
    type: Boolean,
    default: true
  },
  profileImage: {
    type: String,
    trim: true
  },
  // Notification preferences
  notifications: {
    newFoodAlerts: { type: Boolean, default: true },
    requestUpdates: { type: Boolean, default: true },
    promotions: { type: Boolean, default: false }
  },
  // Emergency contact
  emergencyContact: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Emergency contact name cannot exceed 100 characters']
    },
    phone: {
      type: String,
      trim: true,
      match: [/^\d{10}$/, 'Please enter a valid 10-digit phone number']
    },
    relationship: {
      type: String,
      trim: true,
      maxlength: [50, 'Relationship cannot exceed 50 characters']
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
receiverSchema.index({ userId: 1 });
receiverSchema.index({ location: 1 });
receiverSchema.index({ isActive: 1 });
receiverSchema.index({ 'dietaryPreferences.vegetarian': 1 });
receiverSchema.index({ 'dietaryPreferences.vegan': 1 });
receiverSchema.index({ preferredCategories: 1 });

// Virtuals
receiverSchema.virtual('averageRating').get(function() {
  return this.totalRatings > 0 ? (this.ratingSum / this.totalRatings).toFixed(1) : 0;
});

receiverSchema.virtual('completionRate').get(function() {
  return this.totalRequests > 0 ? ((this.completedRequests / this.totalRequests) * 100).toFixed(1) : 0;
});

receiverSchema.virtual('cancellationRate').get(function() {
  return this.totalRequests > 0 ? ((this.cancelledRequests / this.totalRequests) * 100).toFixed(1) : 0;
});

// Instance methods
receiverSchema.methods.addRating = function(rating) {
  this.ratingSum += rating;
  this.totalRatings += 1;
  this.rating = this.ratingSum / this.totalRatings;
  return this.save();
};

receiverSchema.methods.incrementFoodReceived = function() {
  this.totalFoodsReceived += 1;
  return this.save();
};

receiverSchema.methods.incrementRequests = function() {
  this.totalRequests += 1;
  return this.save();
};

receiverSchema.methods.incrementCompleted = function() {
  this.completedRequests += 1;
  return this.save();
};

receiverSchema.methods.incrementCancelled = function() {
  this.cancelledRequests += 1;
  return this.save();
};

receiverSchema.methods.incrementFoodRequests = function() {
  this.totalFoodRequests += 1;
  return this.save();
};

receiverSchema.methods.incrementFulfilledFoodRequests = function() {
  this.fulfilledFoodRequests += 1;
  return this.save();
};

receiverSchema.methods.incrementRatingsGiven = function() {
  this.ratingsGiven += 1;
  return this.save();
};

// Static methods
receiverSchema.statics.findActive = function() {
  return this.find({ isActive: true })
    .populate('userId', 'phoneNumber isActive');
};

receiverSchema.statics.findByLocation = function(location) {
  return this.find({ 
    location: new RegExp(location, 'i'),
    isActive: true
  }).populate('userId', 'phoneNumber');
};

receiverSchema.statics.findByDietaryPreference = function(preference) {
  const query = {};
  query[`dietaryPreferences.${preference}`] = true;

  return this.find({
    ...query,
    isActive: true
  }).populate('userId', 'phoneNumber');
};

// Pre-save middleware to generate custom _id
receiverSchema.pre('save', async function(next) {
  if (this.isNew && !this._id) {
    try {
      this._id = await SequenceService.generateSequenceId('receivers');
    } catch (error) {
      return next(error);
    }
  }
  next();
});

const Receiver = mongoose.model('Receiver', receiverSchema);

export default Receiver;
