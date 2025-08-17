import mongoose from 'mongoose';
import SequenceService from '../services/sequenceService.js';

const fileSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: function() {
      // This will be set in pre-save middleware
      return undefined;
    }
  },
  originalName: {
    type: String,
    required: [true, 'Original file name is required'],
    trim: true,
    maxlength: [255, 'Original name cannot exceed 255 characters']
  },
  fileName: {
    type: String,
    required: [true, 'File name is required'],
    unique: true,
    trim: true
  },
  fileType: {
    type: String,
    required: [true, 'File type is required'],
    trim: true,
    lowercase: true
  },
  mimeType: {
    type: String,
    required: [true, 'MIME type is required'],
    trim: true
  },
  fileSize: {
    type: Number,
    required: [true, 'File size is required'],
    min: [0, 'File size cannot be negative']
  },
  filePath: {
    type: String,
    required: [true, 'File path is required'],
    trim: true
  },
  fileUrl: {
    type: String,
    required: [true, 'File URL is required'],
    trim: true
  },
  folder: {
    type: String,
    required: [true, 'Folder is required'],
    trim: true,
    enum: [
      'uploads',
      'documents',
      'images',
      'videos',
      'audio',
      'profiles',
      'food-images',
      'verification-docs',
      'temp'
    ],
    default: 'uploads'
  },
  category: {
    type: String,
    trim: true,
    enum: [
      'profile-image',
      'food-image',
      'verification-document',
      'identity-proof',
      'address-proof',
      'business-license',
      'food-safety-certificate',
      'other'
    ],
    default: 'other'
  },
  // File metadata
  dimensions: {
    width: {
      type: Number,
      min: 0
    },
    height: {
      type: Number,
      min: 0
    }
  },
  duration: {
    type: Number, // For video/audio files in seconds
    min: 0
  },
  // Upload information
  uploadedBy: {
    type: String, // User ID who uploaded the file
    ref: 'User',
    required: [true, 'Uploader ID is required']
  },
  uploadedByType: {
    type: String,
    enum: ['User', 'Provider', 'Receiver', 'Admin'],
    required: [true, 'Uploader type is required']
  },
  // Associated entity (optional)
  associatedEntity: {
    entityType: {
      type: String,
      enum: ['User', 'Provider', 'Receiver', 'FoodTransaction', 'Request', 'Verification']
    },
    entityId: {
      type: String
    }
  },
  // File status
  status: {
    type: String,
    enum: ['Active', 'Deleted', 'Archived', 'Processing', 'Failed'],
    default: 'Active'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  // Security
  accessLevel: {
    type: String,
    enum: ['public', 'private', 'restricted'],
    default: 'private'
  },
  allowedUsers: [{
    type: String,
    ref: 'User'
  }],
  // File validation
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: String,
    ref: 'User'
  },
  verifiedAt: {
    type: Date
  },
  // Metadata
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Tag cannot exceed 50 characters']
  }],
  // Download tracking
  downloadCount: {
    type: Number,
    default: 0,
    min: 0
  },
  lastDownloaded: {
    type: Date
  },
  // Expiry (optional)
  expiresAt: {
    type: Date
  },
  // Backup information
  isBackedUp: {
    type: Boolean,
    default: false
  },
  backupLocation: {
    type: String,
    trim: true
  },
  // File hash for integrity check
  fileHash: {
    type: String,
    trim: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
fileSchema.index({ fileName: 1 });
fileSchema.index({ fileType: 1 });
fileSchema.index({ folder: 1 });
fileSchema.index({ category: 1 });
fileSchema.index({ uploadedBy: 1 });
fileSchema.index({ status: 1 });
fileSchema.index({ isPublic: 1 });
fileSchema.index({ createdAt: -1 });
fileSchema.index({ 'associatedEntity.entityType': 1, 'associatedEntity.entityId': 1 });

// Virtual for file extension
fileSchema.virtual('fileExtension').get(function() {
  return this.originalName.split('.').pop().toLowerCase();
});

// Virtual for formatted file size
fileSchema.virtual('formattedSize').get(function() {
  const bytes = this.fileSize;
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
});

// Virtual for file age
fileSchema.virtual('fileAge').get(function() {
  const now = new Date();
  const created = this.createdAt;
  const diffTime = Math.abs(now - created);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 30) return `${diffDays} days ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
});

// Instance methods
fileSchema.methods.incrementDownload = function() {
  this.downloadCount += 1;
  this.lastDownloaded = new Date();
  return this.save();
};

fileSchema.methods.markAsDeleted = function() {
  this.status = 'Deleted';
  return this.save();
};

fileSchema.methods.verify = function(verifiedBy) {
  this.isVerified = true;
  this.verifiedBy = verifiedBy;
  this.verifiedAt = new Date();
  return this.save();
};

fileSchema.methods.addTag = function(tag) {
  if (!this.tags.includes(tag)) {
    this.tags.push(tag);
    return this.save();
  }
  return this;
};

fileSchema.methods.removeTag = function(tag) {
  this.tags = this.tags.filter(t => t !== tag);
  return this.save();
};

// Static methods
fileSchema.statics.findByUser = function(userId) {
  return this.find({ uploadedBy: userId, status: 'Active' })
    .sort({ createdAt: -1 });
};

fileSchema.statics.findByType = function(fileType) {
  return this.find({ fileType, status: 'Active' })
    .sort({ createdAt: -1 });
};

fileSchema.statics.findByCategory = function(category) {
  return this.find({ category, status: 'Active' })
    .sort({ createdAt: -1 });
};

fileSchema.statics.findPublic = function() {
  return this.find({ isPublic: true, status: 'Active' })
    .sort({ createdAt: -1 });
};

fileSchema.statics.findByEntity = function(entityType, entityId) {
  return this.find({ 
    'associatedEntity.entityType': entityType,
    'associatedEntity.entityId': entityId,
    status: 'Active'
  }).sort({ createdAt: -1 });
};

// Pre-save middleware to generate custom _id
fileSchema.pre('save', async function(next) {
  if (this.isNew && !this._id) {
    try {
      this._id = await SequenceService.generateSequenceId('files');
    } catch (error) {
      return next(error);
    }
  }
  next();
});

const File = mongoose.model('File', fileSchema);

export default File;
