// Script to fix the food transaction sequence
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import FoodTransaction from './models/FoodTransaction.js';
import Sequence from './models/Sequence.js';

dotenv.config();

async function fixFoodTransactionSequence() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/foodshare');
    console.log('📦 Connected to MongoDB');

    // Find the highest existing food transaction ID
    const existingFoods = await FoodTransaction.find({}, { _id: 1 }).sort({ _id: -1 });
    
    console.log('Existing food transactions:');
    existingFoods.forEach(food => console.log(`  - ${food._id}`));

    if (existingFoods.length === 0) {
      console.log('No existing food transactions found. Resetting sequence to 0.');
      await Sequence.findOneAndUpdate(
        { collectionName: 'foodtransactions' },
        { currentValue: 0 },
        { new: true }
      );
    } else {
      // Extract the numeric part from the highest ID
      const highestId = existingFoods[0]._id;
      const numericPart = parseInt(highestId.replace('DGFT', ''));
      
      console.log(`Highest existing ID: ${highestId}`);
      console.log(`Numeric part: ${numericPart}`);
      
      // Update the sequence to the next available number
      const updatedSequence = await Sequence.findOneAndUpdate(
        { collectionName: 'foodtransactions' },
        { currentValue: numericPart },
        { new: true }
      );
      
      console.log(`✅ Updated sequence currentValue to: ${updatedSequence.currentValue}`);
      console.log(`Next ID will be: DGFT${String(numericPart + 1).padStart(3, '0')}`);
    }

    // Verify the fix
    const sequence = await Sequence.findOne({ collectionName: 'foodtransactions' });
    console.log('\n📊 Current sequence status:');
    console.log(`  Collection: ${sequence.collectionName}`);
    console.log(`  Prefix: ${sequence.prefix}`);
    console.log(`  Current Value: ${sequence.currentValue}`);
    console.log(`  Next ID: ${sequence.prefix}${String(sequence.currentValue + 1).padStart(sequence.paddingLength, '0')}`);

  } catch (error) {
    console.error('❌ Error fixing sequence:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n📦 Disconnected from MongoDB');
    process.exit(0);
  }
}

// Run the fix
fixFoodTransactionSequence();
