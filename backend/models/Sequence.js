import mongoose from 'mongoose';

const sequenceSchema = new mongoose.Schema({
  collectionName: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  prefix: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  currentValue: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  paddingLength: {
    type: Number,
    default: 2,
    min: 1,
    max: 10
  },
  description: {
    type: String,
    trim: true
  },
  lastUsed: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better performance
sequenceSchema.index({ collectionName: 1 });
sequenceSchema.index({ prefix: 1 });

// Static method to get next sequence value with duplicate prevention
sequenceSchema.statics.getNextSequence = async function(collectionName) {
  const maxRetries = 5;
  let retryCount = 0;

  while (retryCount < maxRetries) {
    try {
      // First check current sequence state for debugging
      const currentSequence = await this.findOne({ collectionName });
      if (currentSequence) {
        console.log(`Current sequence for ${collectionName}: currentValue=${currentSequence.currentValue}, prefix=${currentSequence.prefix}`);
      }

      // Use atomic findOneAndUpdate with retry logic for concurrency safety
      let sequence = await this.findOneAndUpdate(
        { collectionName },
        {
          $inc: { currentValue: 1 },
          $set: { lastUsed: new Date() }
        },
        {
          new: true,
          upsert: false
        }
      );

      if (sequence) {
        console.log(`After increment: ${collectionName} currentValue=${sequence.currentValue}`);
      }

      // If sequence doesn't exist, create it automatically
      if (!sequence) {
        console.log(`Creating new sequence for collection: ${collectionName}`);

        // Generate prefix from collection name (first 4-6 chars, uppercase)
        let prefix = `DG${collectionName.toUpperCase().substring(0, 4)}`;

        // Ensure prefix is unique and not too long
        if (prefix.length > 8) {
          prefix = prefix.substring(0, 8);
        }

        // Create new sequence document with atomic operation
        sequence = await this.findOneAndUpdate(
          { collectionName },
          {
            $setOnInsert: {
              collectionName,
              prefix,
              currentValue: 1,
              paddingLength: 3,
              description: `Auto-generated sequence for ${collectionName} collection`,
              createdAt: new Date(),
              lastUsed: new Date()
            }
          },
          {
            new: true,
            upsert: true
          }
        );

        // If it was just created, ensure currentValue starts from 1
        if (sequence.currentValue === 0) {
          console.log(`New sequence created with 0, incrementing to 1 for ${collectionName}`);
          sequence = await this.findOneAndUpdate(
            { collectionName },
            {
              $inc: { currentValue: 1 },
              $set: { lastUsed: new Date() }
            },
            { new: true }
          );
        }
        console.log(`New sequence for ${collectionName}: currentValue=${sequence.currentValue}`);
      } else {
        console.log(`Using existing sequence for ${collectionName}: currentValue=${sequence.currentValue}`);
      }

      // Generate the formatted ID with timestamp suffix for extra uniqueness
      const paddedNumber = sequence.currentValue.toString().padStart(sequence.paddingLength, '0');
      const generatedId = `${sequence.prefix}${paddedNumber}`;

      // Verify uniqueness by checking if this ID already exists in any collection
      const isDuplicate = await this.checkIdUniqueness(generatedId, collectionName);

      if (!isDuplicate) {
        console.log(`Generated unique ID: ${generatedId} for ${collectionName}`);
        return {
          sequenceId: generatedId,
          numericValue: sequence.currentValue,
          prefix: sequence.prefix,
          collectionName: collectionName
        };
      } else {
        console.warn(`Duplicate ID detected: ${generatedId}, retrying...`);
        retryCount++;
        continue;
      }

    } catch (error) {
      retryCount++;
      console.error(`Error getting next sequence (attempt ${retryCount}):`, error);

      if (retryCount >= maxRetries) {
        throw new Error(`Failed to generate unique sequence ID for ${collectionName} after ${maxRetries} attempts: ${error.message}`);
      }

      // Wait a bit before retrying to avoid rapid consecutive failures
      await new Promise(resolve => setTimeout(resolve, 100 * retryCount));
    }
  }

  throw new Error(`Failed to generate unique sequence ID for ${collectionName} after ${maxRetries} attempts`);
};

// Helper method to check ID uniqueness across all collections
sequenceSchema.statics.checkIdUniqueness = async function(generatedId, collectionName) {
  try {
    // Import mongoose dynamically for ES modules
    const mongoose = (await import('mongoose')).default;

    // List of all collections that use sequence IDs
    const collectionsToCheck = [
      'users', 'providers', 'receivers', 'foodtransactions',
      'files', 'otps', 'requests', 'foodrequests'
    ];

    // Check if the generated ID exists in any collection
    for (const collection of collectionsToCheck) {
      try {
        const model = mongoose.models[collection] || mongoose.model(collection);
        const existingDoc = await model.findById(generatedId).lean();
        if (existingDoc) {
          console.warn(`Duplicate ID found in ${collection}: ${generatedId}`);
          return true; // Duplicate found
        }
      } catch (error) {
        // Collection might not exist or model not registered, continue checking
        continue;
      }
    }

    return false; // No duplicates found
  } catch (error) {
    console.error('Error checking ID uniqueness:', error);
    return false; // Assume no duplicates if check fails
  }
};

// Method to force increment sequence if duplicates are detected
sequenceSchema.statics.forceIncrementSequence = async function(collectionName, incrementBy = 1) {
  try {
    const sequence = await this.findOneAndUpdate(
      { collectionName },
      {
        $inc: { currentValue: incrementBy },
        $set: { lastUsed: new Date() }
      },
      { new: true }
    );

    console.log(`Force incremented ${collectionName} sequence by ${incrementBy}, new value: ${sequence.currentValue}`);
    return sequence;
  } catch (error) {
    console.error('Error force incrementing sequence:', error);
    throw error;
  }
};

// Method to get current sequence status
sequenceSchema.statics.getSequenceStatus = async function(collectionName) {
  try {
    const sequence = await this.findOne({ collectionName });
    if (!sequence) {
      return { exists: false, message: `Sequence for ${collectionName} does not exist` };
    }

    return {
      exists: true,
      collectionName: sequence.collectionName,
      prefix: sequence.prefix,
      currentValue: sequence.currentValue,
      nextId: `${sequence.prefix}${(sequence.currentValue + 1).toString().padStart(sequence.paddingLength, '0')}`,
      lastUsed: sequence.lastUsed,
      totalGenerated: sequence.currentValue
    };
  } catch (error) {
    console.error('Error getting sequence status:', error);
    throw error;
  }
};

// Static method to initialize sequences
sequenceSchema.statics.initializeSequences = async function() {
  try {
    const sequences = [
      {
        collectionName: 'users',
        prefix: 'DGU',
        currentValue: 0,
        paddingLength: 2,
        description: 'User sequence for all users'
      },
      {
        collectionName: 'providers',
        prefix: 'DGPRO',
        currentValue: 0,
        paddingLength: 2,
        description: 'Provider sequence'
      },
      {
        collectionName: 'receivers',
        prefix: 'DGRES',
        currentValue: 0,
        paddingLength: 2,
        description: 'Receiver sequence'
      },
      {
        collectionName: 'foodtransactions',
        prefix: 'DGFT',
        currentValue: 0,
        paddingLength: 3,
        description: 'Food Transaction sequence'
      },
      {
        collectionName: 'requests',
        prefix: 'DGREQ',
        currentValue: 0,
        paddingLength: 3,
        description: 'Request sequence'
      },
      {
        collectionName: 'otps',
        prefix: 'DGOTP',
        currentValue: 0,
        paddingLength: 4,
        description: 'OTP sequence'
      },
      {
        collectionName: 'files',
        prefix: 'DGFILE',
        currentValue: 0,
        paddingLength: 4,
        description: 'File sequence'
      },
      {
        collectionName: 'foodrequests',
        prefix: 'DGREQST',
        currentValue: 0,
        paddingLength: 3,
        description: 'Food Request sequence'
      }
    ];

    for (const seqData of sequences) {
      // Only create sequence if it doesn't exist - don't overwrite existing ones
      const existingSequence = await this.findOne({ collectionName: seqData.collectionName });

      if (!existingSequence) {
        console.log(`Creating new sequence for ${seqData.collectionName}`);
        await this.create(seqData);
      } else {
        console.log(`Sequence for ${seqData.collectionName} already exists (currentValue: ${existingSequence.currentValue}) - skipping`);
      }
    }

    console.log('✅ All sequences initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Error initializing sequences:', error);
    throw error;
  }
};

// Static method to reset a sequence
sequenceSchema.statics.resetSequence = async function(collectionName, newValue = 0) {
  try {
    const sequence = await this.findOneAndUpdate(
      { collectionName },
      { currentValue: newValue },
      { new: true }
    );

    if (!sequence) {
      throw new Error(`Sequence not found for collection: ${collectionName}`);
    }

    console.log(`Sequence for ${collectionName} reset to ${newValue}`);
    return sequence;
  } catch (error) {
    console.error('Error resetting sequence:', error);
    throw error;
  }
};

// Static method to get current sequence info
sequenceSchema.statics.getSequenceInfo = async function(collectionName) {
  try {
    const sequence = await this.findOne({ collectionName });
    
    if (!sequence) {
      throw new Error(`Sequence not found for collection: ${collectionName}`);
    }

    return {
      collectionName: sequence.collectionName,
      prefix: sequence.prefix,
      currentValue: sequence.currentValue,
      nextId: `${sequence.prefix}${(sequence.currentValue + 1).toString().padStart(sequence.paddingLength, '0')}`,
      paddingLength: sequence.paddingLength,
      description: sequence.description
    };
  } catch (error) {
    console.error('Error getting sequence info:', error);
    throw error;
  }
};

// Static method to get all sequences
sequenceSchema.statics.getAllSequences = async function() {
  try {
    const sequences = await this.find({}).sort({ collectionName: 1 });
    
    return sequences.map(seq => ({
      collectionName: seq.collectionName,
      prefix: seq.prefix,
      currentValue: seq.currentValue,
      nextId: `${seq.prefix}${(seq.currentValue + 1).toString().padStart(seq.paddingLength, '0')}`,
      paddingLength: seq.paddingLength,
      description: seq.description,
      createdAt: seq.createdAt,
      updatedAt: seq.updatedAt
    }));
  } catch (error) {
    console.error('Error getting all sequences:', error);
    throw error;
  }
};

// Instance method to generate next ID preview
sequenceSchema.methods.getNextIdPreview = function() {
  const nextValue = this.currentValue + 1;
  const paddedNumber = nextValue.toString().padStart(this.paddingLength, '0');
  return `${this.prefix}${paddedNumber}`;
};

// Virtual for next ID
sequenceSchema.virtual('nextId').get(function() {
  return this.getNextIdPreview();
});

const Sequence = mongoose.model('Sequence', sequenceSchema);

export default Sequence;
