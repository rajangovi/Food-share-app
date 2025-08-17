import File from '../models/File.js';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
import multer from 'multer';

// Create uploads directory if it doesn't exist
const createUploadDirs = async () => {
  const dirs = [
    'uploads',
    'uploads/documents',
    'uploads/images',
    'uploads/videos',
    'uploads/audio',
    'uploads/profiles',
    'uploads/food-images',
    'uploads/verification-docs',
    'uploads/temp'
  ];

  for (const dir of dirs) {
    try {
      await fs.mkdir(dir, { recursive: true });
    } catch (error) {
      console.error(`Error creating directory ${dir}:`, error);
    }
  }
};

// Initialize upload directories
createUploadDirs();

// Generate unique filename
const generateFileName = (originalName) => {
  const timestamp = Date.now();
  const random = crypto.randomBytes(8).toString('hex');
  const extension = path.extname(originalName);
  return `${timestamp}_${random}${extension}`;
};

// Get file category based on MIME type
const getFileCategory = (mimeType, category) => {
  if (category) return category;
  
  if (mimeType.startsWith('image/')) return 'other';
  if (mimeType.startsWith('video/')) return 'other';
  if (mimeType.startsWith('audio/')) return 'other';
  if (mimeType.includes('pdf') || mimeType.includes('document')) return 'other';
  
  return 'other';
};

// Get folder based on category
const getFolderByCategory = (category) => {
  const folderMap = {
    'profile-image': 'profiles',
    'food-image': 'food-images',
    'verification-document': 'verification-docs',
    'identity-proof': 'verification-docs',
    'address-proof': 'verification-docs',
    'business-license': 'verification-docs',
    'food-safety-certificate': 'verification-docs'
  };
  
  return folderMap[category] || 'uploads';
};

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const category = req.body.category || 'other';
    const folder = getFolderByCategory(category);
    cb(null, `uploads/${folder}`);
  },
  filename: (req, file, cb) => {
    const fileName = generateFileName(file.originalname);
    cb(null, fileName);
  }
});

const fileFilter = (req, file, cb) => {
  // Define allowed file types
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'video/mp4',
    'video/avi',
    'video/mov',
    'audio/mp3',
    'audio/wav',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, videos, audio, and documents are allowed.'), false);
  }
};

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5 // Maximum 5 files at once
  }
});

// Upload single file
export const uploadSingleFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No file uploaded'
      });
    }

    const {
      category = 'other',
      description = '',
      tags = [],
      isPublic = false,
      accessLevel = 'private',
      associatedEntityType,
      associatedEntityId,
      expiresAt
    } = req.body;

    // Calculate file hash
    const fileBuffer = await fs.readFile(req.file.path);
    const fileHash = crypto.createHash('md5').update(fileBuffer).digest('hex');

    // Get file dimensions for images
    let dimensions = {};
    if (req.file.mimetype.startsWith('image/')) {
      // You can use sharp or other image processing library here
      // For now, we'll leave it empty
    }

    const folder = getFolderByCategory(category);
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${folder}/${req.file.filename}`;

    const fileData = {
      originalName: req.file.originalname,
      fileName: req.file.filename,
      fileType: path.extname(req.file.originalname).toLowerCase().substring(1),
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: req.file.path,
      fileUrl: fileUrl,
      folder: folder,
      category: getFileCategory(req.file.mimetype, category),
      uploadedBy: req.user._id,
      uploadedByType: req.user.userType,
      description,
      tags: Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim()),
      isPublic: isPublic === 'true' || isPublic === true,
      accessLevel,
      fileHash,
      dimensions
    };

    // Add associated entity if provided
    if (associatedEntityType && associatedEntityId) {
      fileData.associatedEntity = {
        entityType: associatedEntityType,
        entityId: associatedEntityId
      };
    }

    // Add expiry if provided
    if (expiresAt) {
      fileData.expiresAt = new Date(expiresAt);
    }

    const file = new File(fileData);
    await file.save();

    res.status(201).json({
      status: 'success',
      message: 'File uploaded successfully',
      data: file
    });

  } catch (error) {
    console.error('Upload file error:', error);
    
    // Clean up uploaded file if database save fails
    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to upload file'
    });
  }
};

// Upload multiple files
export const uploadMultipleFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No files uploaded'
      });
    }

    const {
      category = 'other',
      description = '',
      tags = [],
      isPublic = false,
      accessLevel = 'private',
      associatedEntityType,
      associatedEntityId
    } = req.body;

    const uploadedFiles = [];
    const errors = [];

    for (const file of req.files) {
      try {
        // Calculate file hash
        const fileBuffer = await fs.readFile(file.path);
        const fileHash = crypto.createHash('md5').update(fileBuffer).digest('hex');

        const folder = getFolderByCategory(category);
        const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${folder}/${file.filename}`;

        const fileData = {
          originalName: file.originalname,
          fileName: file.filename,
          fileType: path.extname(file.originalname).toLowerCase().substring(1),
          mimeType: file.mimetype,
          fileSize: file.size,
          filePath: file.path,
          fileUrl: fileUrl,
          folder: folder,
          category: getFileCategory(file.mimetype, category),
          uploadedBy: req.user._id,
          uploadedByType: req.user.userType,
          description,
          tags: Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim()),
          isPublic: isPublic === 'true' || isPublic === true,
          accessLevel,
          fileHash
        };

        // Add associated entity if provided
        if (associatedEntityType && associatedEntityId) {
          fileData.associatedEntity = {
            entityType: associatedEntityType,
            entityId: associatedEntityId
          };
        }

        const fileDoc = new File(fileData);
        await fileDoc.save();
        uploadedFiles.push(fileDoc);

      } catch (error) {
        console.error(`Error uploading file ${file.originalname}:`, error);
        errors.push({
          fileName: file.originalname,
          error: error.message
        });

        // Clean up file
        try {
          await fs.unlink(file.path);
        } catch (unlinkError) {
          console.error('Error deleting file:', unlinkError);
        }
      }
    }

    res.status(201).json({
      status: 'success',
      message: `${uploadedFiles.length} files uploaded successfully`,
      data: {
        uploadedFiles,
        errors: errors.length > 0 ? errors : undefined,
        totalUploaded: uploadedFiles.length,
        totalErrors: errors.length
      }
    });

  } catch (error) {
    console.error('Upload multiple files error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to upload files'
    });
  }
};

// Get all files with filtering and pagination
export const getAllFiles = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      fileType,
      category,
      folder,
      uploadedBy,
      status = 'Active',
      isPublic,
      search
    } = req.query;

    // Build query
    const query = { status };

    if (fileType) query.fileType = fileType;
    if (category) query.category = category;
    if (folder) query.folder = folder;
    if (uploadedBy) query.uploadedBy = uploadedBy;
    if (isPublic !== undefined) query.isPublic = isPublic === 'true';

    // Search in file names and descriptions
    if (search) {
      query.$or = [
        { originalName: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Check access permissions
    if (req.user.userType !== 'Admin') {
      query.$or = [
        { uploadedBy: req.user._id },
        { isPublic: true },
        { allowedUsers: req.user._id }
      ];
    }

    const skip = (page - 1) * limit;
    const files = await File.find(query)
      .populate('uploadedBy', 'phoneNumber userType')
      .populate('verifiedBy', 'phoneNumber userType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await File.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        files,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all files error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get files'
    });
  }
};

// Get file by ID
export const getFileById = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await File.findOne({ _id: fileId, status: 'Active' })
      .populate('uploadedBy', 'phoneNumber userType')
      .populate('verifiedBy', 'phoneNumber userType');

    if (!file) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found'
      });
    }

    // Check access permissions
    const hasAccess = file.isPublic ||
                     file.uploadedBy._id.toString() === req.user._id ||
                     file.allowedUsers.includes(req.user._id) ||
                     req.user.userType === 'Admin';

    if (!hasAccess) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    res.status(200).json({
      status: 'success',
      data: file
    });

  } catch (error) {
    console.error('Get file by ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get file'
    });
  }
};

// Download file
export const downloadFile = async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await File.findOne({ _id: fileId, status: 'Active' });

    if (!file) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found'
      });
    }

    // Check access permissions
    const hasAccess = file.isPublic ||
                     file.uploadedBy.toString() === req.user._id ||
                     file.allowedUsers.includes(req.user._id) ||
                     req.user.userType === 'Admin';

    if (!hasAccess) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Check if file exists on disk
    try {
      await fs.access(file.filePath);
    } catch (error) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found on disk'
      });
    }

    // Increment download count
    await file.incrementDownload();

    // Set headers for file download
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    res.setHeader('Content-Type', file.mimeType);

    // Send file
    res.sendFile(path.resolve(file.filePath));

  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to download file'
    });
  }
};

// Update file metadata
export const updateFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated
    delete updateData.fileName;
    delete updateData.filePath;
    delete updateData.fileUrl;
    delete updateData.fileSize;
    delete updateData.mimeType;
    delete updateData.uploadedBy;
    delete updateData.fileHash;

    const file = await File.findOne({ _id: fileId, status: 'Active' });

    if (!file) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found'
      });
    }

    // Check permissions
    const canUpdate = file.uploadedBy.toString() === req.user._id || req.user.userType === 'Admin';

    if (!canUpdate) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const updatedFile = await File.findByIdAndUpdate(
      fileId,
      updateData,
      { new: true, runValidators: true }
    ).populate('uploadedBy', 'phoneNumber userType');

    res.status(200).json({
      status: 'success',
      message: 'File updated successfully',
      data: updatedFile
    });

  } catch (error) {
    console.error('Update file error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update file'
    });
  }
};

// Delete file
export const deleteFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    const { permanent = false } = req.query;

    const file = await File.findOne({ _id: fileId, status: 'Active' });

    if (!file) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found'
      });
    }

    // Check permissions
    const canDelete = file.uploadedBy.toString() === req.user._id || req.user.userType === 'Admin';

    if (!canDelete) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    if (permanent === 'true') {
      // Permanently delete file from disk and database
      try {
        await fs.unlink(file.filePath);
      } catch (error) {
        console.warn('File not found on disk:', error.message);
      }

      await File.findByIdAndDelete(fileId);

      res.status(200).json({
        status: 'success',
        message: 'File permanently deleted'
      });
    } else {
      // Soft delete - mark as deleted
      await file.markAsDeleted();

      res.status(200).json({
        status: 'success',
        message: 'File deleted successfully'
      });
    }

  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete file'
    });
  }
};

// Get user's files
export const getUserFiles = async (req, res) => {
  try {
    const { page = 1, limit = 10, fileType, category } = req.query;
    const userId = req.params.userId || req.user._id;

    // Check if user can access these files
    if (userId !== req.user._id && req.user.userType !== 'Admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const query = { uploadedBy: userId, status: 'Active' };
    if (fileType) query.fileType = fileType;
    if (category) query.category = category;

    const skip = (page - 1) * limit;
    const files = await File.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await File.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        files,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user files error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get user files'
    });
  }
};

// Get files by entity
export const getFilesByEntity = async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const query = {
      'associatedEntity.entityType': entityType,
      'associatedEntity.entityId': entityId,
      status: 'Active'
    };

    const skip = (page - 1) * limit;
    const files = await File.find(query)
      .populate('uploadedBy', 'phoneNumber userType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await File.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        files,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get files by entity error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get files'
    });
  }
};

// Get file statistics
export const getFileStats = async (req, res) => {
  try {
    const userId = req.user.userType === 'Admin' ? null : req.user._id;
    const baseQuery = userId ? { uploadedBy: userId } : {};

    const stats = {
      totalFiles: await File.countDocuments({ ...baseQuery, status: 'Active' }),
      totalSize: 0,
      filesByType: {},
      filesByCategory: {},
      filesByFolder: {},
      recentFiles: []
    };

    // Get file size aggregation
    const sizeAgg = await File.aggregate([
      { $match: { ...baseQuery, status: 'Active' } },
      { $group: { _id: null, totalSize: { $sum: '$fileSize' } } }
    ]);

    if (sizeAgg.length > 0) {
      stats.totalSize = sizeAgg[0].totalSize;
    }

    // Get files by type
    const typeAgg = await File.aggregate([
      { $match: { ...baseQuery, status: 'Active' } },
      { $group: { _id: '$fileType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    stats.filesByType = typeAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    // Get files by category
    const categoryAgg = await File.aggregate([
      { $match: { ...baseQuery, status: 'Active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    stats.filesByCategory = categoryAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    // Get recent files
    stats.recentFiles = await File.find({ ...baseQuery, status: 'Active' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('originalName fileType fileSize createdAt');

    res.status(200).json({
      status: 'success',
      data: stats
    });

  } catch (error) {
    console.error('Get file stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get file statistics'
    });
  }
};
