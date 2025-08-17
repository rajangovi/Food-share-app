import SequenceService from '../services/sequenceService.js';

// Get all sequences information
export const getAllSequences = async (req, res) => {
  try {
    const sequences = await SequenceService.getAllSequences();
    
    res.status(200).json({
      status: 'success',
      message: 'Sequences retrieved successfully',
      data: {
        totalSequences: sequences.length,
        sequences
      }
    });
  } catch (error) {
    console.error('Get all sequences error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve sequences'
    });
  }
};

// Get specific sequence information
export const getSequenceInfo = async (req, res) => {
  try {
    const { collectionName } = req.params;
    
    const sequenceInfo = await SequenceService.getSequenceInfo(collectionName);
    
    res.status(200).json({
      status: 'success',
      message: 'Sequence information retrieved successfully',
      data: sequenceInfo
    });
  } catch (error) {
    console.error('Get sequence info error:', error);
    res.status(404).json({
      status: 'error',
      message: error.message || 'Sequence not found'
    });
  }
};

// Get sequence statistics
export const getSequenceStats = async (req, res) => {
  try {
    const stats = await SequenceService.getSequenceStats();
    
    res.status(200).json({
      status: 'success',
      message: 'Sequence statistics retrieved successfully',
      data: stats
    });
  } catch (error) {
    console.error('Get sequence stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve sequence statistics'
    });
  }
};

// Reset a specific sequence
export const resetSequence = async (req, res) => {
  try {
    const { collectionName } = req.params;
    const { newValue = 0 } = req.body;
    
    // Validate newValue
    if (typeof newValue !== 'number' || newValue < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'New value must be a non-negative number'
      });
    }
    
    const updatedSequence = await SequenceService.resetSequence(collectionName, newValue);
    
    res.status(200).json({
      status: 'success',
      message: `Sequence for ${collectionName} reset successfully`,
      data: {
        collectionName: updatedSequence.collectionName,
        prefix: updatedSequence.prefix,
        previousValue: updatedSequence.currentValue,
        newValue: newValue,
        nextId: `${updatedSequence.prefix}${(newValue + 1).toString().padStart(updatedSequence.paddingLength, '0')}`
      }
    });
  } catch (error) {
    console.error('Reset sequence error:', error);
    res.status(400).json({
      status: 'error',
      message: error.message || 'Failed to reset sequence'
    });
  }
};

// Reset all sequences
export const resetAllSequences = async (req, res) => {
  try {
    const { newValue = 0 } = req.body;
    
    // Validate newValue
    if (typeof newValue !== 'number' || newValue < 0) {
      return res.status(400).json({
        status: 'error',
        message: 'New value must be a non-negative number'
      });
    }
    
    const updatedSequences = await SequenceService.resetAllSequences(newValue);
    
    res.status(200).json({
      status: 'success',
      message: `All sequences reset to ${newValue} successfully`,
      data: {
        totalSequencesReset: updatedSequences.length,
        newValue: newValue,
        sequences: updatedSequences.map(seq => ({
          collectionName: seq.collectionName,
          prefix: seq.prefix,
          currentValue: seq.currentValue
        }))
      }
    });
  } catch (error) {
    console.error('Reset all sequences error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to reset all sequences'
    });
  }
};

// Initialize sequences (useful for setup)
export const initializeSequences = async (req, res) => {
  try {
    await SequenceService.initializeSequences();
    const sequences = await SequenceService.getAllSequences();
    
    res.status(200).json({
      status: 'success',
      message: 'Sequences initialized successfully',
      data: {
        totalSequences: sequences.length,
        sequences: sequences.map(seq => ({
          collectionName: seq.collectionName,
          prefix: seq.prefix,
          currentValue: seq.currentValue,
          nextId: seq.nextId
        }))
      }
    });
  } catch (error) {
    console.error('Initialize sequences error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to initialize sequences'
    });
  }
};

// Generate next ID for a collection (for testing)
export const generateNextId = async (req, res) => {
  try {
    const { collectionName } = req.params;
    
    const nextId = await SequenceService.generateId(collectionName);
    
    res.status(200).json({
      status: 'success',
      message: 'Next ID generated successfully',
      data: {
        collectionName,
        generatedId: nextId
      }
    });
  } catch (error) {
    console.error('Generate next ID error:', error);
    res.status(400).json({
      status: 'error',
      message: error.message || 'Failed to generate next ID'
    });
  }
};

// Validate sequence ID format
export const validateSequenceId = async (req, res) => {
  try {
    const { collectionName } = req.params;
    const { sequenceId } = req.body;
    
    if (!sequenceId) {
      return res.status(400).json({
        status: 'error',
        message: 'Sequence ID is required'
      });
    }
    
    const isValid = await SequenceService.validateSequenceId(sequenceId, collectionName);
    const numericValue = await SequenceService.extractNumericValue(sequenceId, collectionName);
    
    res.status(200).json({
      status: 'success',
      message: 'Sequence ID validation completed',
      data: {
        sequenceId,
        collectionName,
        isValid,
        numericValue,
        isValidFormat: isValid && numericValue !== null
      }
    });
  } catch (error) {
    console.error('Validate sequence ID error:', error);
    res.status(400).json({
      status: 'error',
      message: error.message || 'Failed to validate sequence ID'
    });
  }
};
