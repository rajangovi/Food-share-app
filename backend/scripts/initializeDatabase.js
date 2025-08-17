import mongoose from 'mongoose';
import dotenv from 'dotenv';
import SequenceService from '../services/sequenceService.js';

// Load environment variables
dotenv.config();

const initializeDatabase = async () => {
  try {
    console.log('🚀 Starting database initialization...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 Connected to MongoDB');
    
    // Initialize sequences
    console.log('🔢 Initializing sequences...');
    await SequenceService.initializeSequences();
    
    // Display sequence information
    console.log('\n📊 Sequence Information:');
    const sequences = await SequenceService.getAllSequences();
    
    console.table(sequences.map(seq => ({
      Collection: seq.collectionName,
      Prefix: seq.prefix,
      'Current Value': seq.currentValue,
      'Next ID': seq.nextId,
      'Padding Length': seq.paddingLength,
      Description: seq.description
    })));
    
    console.log('\n✅ Database initialization completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   • Total sequences: ${sequences.length}`);
    console.log(`   • Ready to generate _id values with prefixes: ${sequences.map(s => s.prefix).join(', ')}`);

    // Test sequence generation
    console.log('\n🧪 Testing sequence generation:');
    try {
      const testIds = {
        user: await SequenceService.generateUserId(),
        provider: await SequenceService.generateProviderId(),
        receiver: await SequenceService.generateReceiverId(),
        foodTransaction: await SequenceService.generateFoodTransactionId(),
        request: await SequenceService.generateRequestId(),
        otp: await SequenceService.generateOtpId(),
        file: await SequenceService.generateFileId(),
        foodRequest: await SequenceService.generateFoodRequestId()
      };

      console.log('   Generated test _id values:');
      Object.entries(testIds).forEach(([type, id]) => {
        console.log(`   • ${type}: ${id}`);
      });

      console.log('\n✅ All sequences are working correctly!');
    } catch (testError) {
      console.error('❌ Error testing sequence generation:', testError.message);
    }
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n📦 Database connection closed');
    process.exit(0);
  }
};

// Run initialization if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initializeDatabase();
}

export default initializeDatabase;
