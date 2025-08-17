import Sequence from '../models/Sequence.js';

class SequenceService {
  /**
   * Generate next sequence ID for a collection
   * @param {string} collectionName - Name of the collection
   * @returns {Promise<string>} - Generated sequence ID
   */
  static async generateId(collectionName) {
    try {
      const result = await Sequence.getNextSequence(collectionName);
      return result.sequenceId;
    } catch (error) {
      console.error(`Error generating ID for ${collectionName}:`, error);
      throw new Error(`Failed to generate sequence ID for ${collectionName}`);
    }
  }

  /**
   * Generate next sequence ID for any collection type
   * @param {string} collectionType - Type of collection (any string - will auto-create if doesn't exist)
   * @returns {Promise<string>} - Generated sequence ID
   * @example
   * // Generate user ID
   * const userId = await SequenceService.generateSequenceId('users'); // Returns: DGU01
   *
   * // Generate provider ID
   * const providerId = await SequenceService.generateSequenceId('providers'); // Returns: DGPRO01
   *
   * // Generate food transaction ID
   * const foodId = await SequenceService.generateSequenceId('foodtransactions'); // Returns: DGFT001
   *
   * // Generate new collection type (auto-creates sequence)
   * const customId = await SequenceService.generateSequenceId('customcollection'); // Returns: DGCUST001
   */
  static async generateSequenceId(collectionType) {
    if (!collectionType || typeof collectionType !== 'string') {
      throw new Error('Collection type must be a non-empty string');
    }

    return await this.generateId(collectionType);
  }

  // Backward compatibility methods (deprecated - use generateSequenceId instead)
  static async generateUserId() {
    return await this.generateSequenceId('users');
  }

  static async generateProviderId() {
    return await this.generateSequenceId('providers');
  }

  static async generateReceiverId() {
    return await this.generateSequenceId('receivers');
  }

  static async generateFoodTransactionId() {
    return await this.generateSequenceId('foodtransactions');
  }

  static async generateRequestId() {
    return await this.generateSequenceId('requests');
  }

  static async generateOtpId() {
    return await this.generateSequenceId('otps');
  }

  static async generateFileId() {
    return await this.generateSequenceId('files');
  }

  static async generateFoodRequestId() {
    return await this.generateSequenceId('foodrequests');
  }

  /**
   * Initialize all sequences
   * @returns {Promise<boolean>} - Success status
   */
  static async initializeSequences() {
    try {
      await Sequence.initializeSequences();
      return true;
    } catch (error) {
      console.error('Error initializing sequences:', error);
      throw error;
    }
  }

  /**
   * Get sequence information for a collection
   * @param {string} collectionName - Name of the collection
   * @returns {Promise<Object>} - Sequence information
   */
  static async getSequenceInfo(collectionName) {
    try {
      return await Sequence.getSequenceInfo(collectionName);
    } catch (error) {
      console.error(`Error getting sequence info for ${collectionName}:`, error);
      throw error;
    }
  }

  /**
   * Get all sequences information
   * @returns {Promise<Array>} - Array of all sequences
   */
  static async getAllSequences() {
    try {
      return await Sequence.getAllSequences();
    } catch (error) {
      console.error('Error getting all sequences:', error);
      throw error;
    }
  }

  /**
   * Reset a sequence to a specific value
   * @param {string} collectionName - Name of the collection
   * @param {number} newValue - New value to reset to (default: 0)
   * @returns {Promise<Object>} - Updated sequence
   */
  static async resetSequence(collectionName, newValue = 0) {
    try {
      return await Sequence.resetSequence(collectionName, newValue);
    } catch (error) {
      console.error(`Error resetting sequence for ${collectionName}:`, error);
      throw error;
    }
  }

  /**
   * Validate if a sequence ID matches the expected format
   * @param {string} sequenceId - The sequence ID to validate
   * @param {string} collectionName - The collection name to validate against
   * @returns {Promise<boolean>} - Validation result
   */
  static async validateSequenceId(sequenceId, collectionName) {
    try {
      const sequenceInfo = await this.getSequenceInfo(collectionName);
      const regex = new RegExp(`^${sequenceInfo.prefix}\\d{${sequenceInfo.paddingLength}}$`);
      return regex.test(sequenceId);
    } catch (error) {
      console.error('Error validating sequence ID:', error);
      return false;
    }
  }

  /**
   * Extract numeric value from sequence ID
   * @param {string} sequenceId - The sequence ID
   * @param {string} collectionName - The collection name
   * @returns {Promise<number|null>} - Numeric value or null if invalid
   */
  static async extractNumericValue(sequenceId, collectionName) {
    try {
      const sequenceInfo = await this.getSequenceInfo(collectionName);
      if (sequenceId.startsWith(sequenceInfo.prefix)) {
        const numericPart = sequenceId.substring(sequenceInfo.prefix.length);
        return parseInt(numericPart, 10);
      }
      return null;
    } catch (error) {
      console.error('Error extracting numeric value:', error);
      return null;
    }
  }

  /**
   * Get sequence statistics
   * @returns {Promise<Object>} - Statistics for all sequences
   */
  static async getSequenceStats() {
    try {
      const sequences = await this.getAllSequences();
      
      const stats = {
        totalSequences: sequences.length,
        totalIdsGenerated: sequences.reduce((sum, seq) => sum + seq.currentValue, 0),
        sequences: sequences.map(seq => ({
          collection: seq.collectionName,
          prefix: seq.prefix,
          currentValue: seq.currentValue,
          nextId: seq.nextId,
          totalGenerated: seq.currentValue
        }))
      };

      return stats;
    } catch (error) {
      console.error('Error getting sequence statistics:', error);
      throw error;
    }
  }

  /**
   * Bulk reset all sequences
   * @param {number} newValue - New value to reset all sequences to (default: 0)
   * @returns {Promise<Array>} - Array of updated sequences
   */
  static async resetAllSequences(newValue = 0) {
    try {
      const sequences = await Sequence.find({});
      const resetPromises = sequences.map(seq =>
        this.resetSequence(seq.collectionName, newValue)
      );

      const results = await Promise.all(resetPromises);
      console.log(`All ${sequences.length} sequences reset to ${newValue}`);
      return results;
    } catch (error) {
      console.error('Error resetting all sequences:', error);
      throw error;
    }
  }

  /**
   * Ensure unique ID generation with retry mechanism
   * @param {string} collectionType - Collection type
   * @param {number} maxRetries - Maximum retry attempts (default: 3)
   * @returns {Promise<string>} - Guaranteed unique sequence ID
   */
  static async generateUniqueSequenceId(collectionType, maxRetries = 3) {
    if (!collectionType || typeof collectionType !== 'string') {
      throw new Error('Collection type must be a non-empty string');
    }

    let attempt = 0;
    const generatedIds = new Set();

    while (attempt < maxRetries) {
      try {
        const sequenceId = await this.generateId(collectionType);

        // Double-check uniqueness
        if (!generatedIds.has(sequenceId)) {
          generatedIds.add(sequenceId);
          console.log(`✅ Generated unique ID: ${sequenceId} for ${collectionType} (attempt ${attempt + 1})`);
          return sequenceId;
        } else {
          console.warn(`⚠️ Duplicate detected: ${sequenceId}, retrying...`);
          attempt++;
        }
      } catch (error) {
        attempt++;
        console.error(`❌ Error generating ID (attempt ${attempt}):`, error.message);

        if (attempt >= maxRetries) {
          throw new Error(`Failed to generate unique ID for ${collectionType} after ${maxRetries} attempts: ${error.message}`);
        }

        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, 100 * attempt));
      }
    }

    throw new Error(`Failed to generate unique ID for ${collectionType} after ${maxRetries} attempts`);
  }

  /**
   * Verify sequence integrity and fix any issues
   * @returns {Promise<Object>} - Integrity check results
   */
  static async verifySequenceIntegrity() {
    try {
      const sequences = await this.getAllSequences();
      const issues = [];
      const fixes = [];

      for (const sequence of sequences) {
        // Check for negative values
        if (sequence.currentValue < 0) {
          issues.push(`${sequence.collectionName}: Negative current value (${sequence.currentValue})`);
          await this.resetSequence(sequence.collectionName, 0);
          fixes.push(`${sequence.collectionName}: Reset to 0`);
        }

        // Check for missing prefix
        if (!sequence.prefix || sequence.prefix.length < 2) {
          issues.push(`${sequence.collectionName}: Invalid prefix (${sequence.prefix})`);
          const newPrefix = `DG${sequence.collectionName.toUpperCase().substring(0, 4)}`;
          await Sequence.findOneAndUpdate(
            { collectionName: sequence.collectionName },
            { $set: { prefix: newPrefix } }
          );
          fixes.push(`${sequence.collectionName}: Fixed prefix to ${newPrefix}`);
        }
      }

      return {
        totalSequences: sequences.length,
        issuesFound: issues.length,
        issues,
        fixesApplied: fixes.length,
        fixes,
        status: issues.length === 0 ? 'healthy' : 'fixed'
      };
    } catch (error) {
      console.error('Error verifying sequence integrity:', error);
      throw error;
    }
  }
}

export default SequenceService;
