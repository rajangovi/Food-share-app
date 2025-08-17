// Test to verify sequence continues from correct currentValue
import mongoose from 'mongoose';
import SequenceService from './services/sequenceService.js';
import Sequence from './models/Sequence.js';
import dotenv from 'dotenv';

dotenv.config();

async function testSequenceContinuation() {
  console.log('🧪 Testing Sequence Continuation from Current Value\n');

  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database\n');

    // Check current foodtransactions sequence
    console.log('1️⃣ Checking current foodtransactions sequence:\n');
    
    const currentSequence = await Sequence.findOne({ collectionName: 'foodtransactions' });
    if (currentSequence) {
      console.log(`📊 Current sequence state:`);
      console.log(`   Collection: ${currentSequence.collectionName}`);
      console.log(`   Prefix: ${currentSequence.prefix}`);
      console.log(`   Current Value: ${currentSequence.currentValue}`);
      console.log(`   Last Used: ${currentSequence.lastUsed}`);
      console.log(`   Expected Next ID: ${currentSequence.prefix}${(currentSequence.currentValue + 1).toString().padStart(3, '0')}`);
    } else {
      console.log('❌ No sequence found for foodtransactions');
      return;
    }

    // Generate next ID and verify it continues from current value
    console.log('\n2️⃣ Generating next ID:\n');
    
    const expectedNextValue = currentSequence.currentValue + 1;
    const expectedNextId = `${currentSequence.prefix}${expectedNextValue.toString().padStart(3, '0')}`;
    
    console.log(`🎯 Expected next ID: ${expectedNextId}`);
    
    try {
      const actualNextId = await SequenceService.generateSequenceId('foodtransactions');
      console.log(`✅ Actual generated ID: ${actualNextId}`);
      
      if (actualNextId === expectedNextId) {
        console.log('🎉 SUCCESS: ID generated correctly from current value!');
      } else {
        console.log('❌ MISMATCH: ID not generated from current value!');
        console.log(`   Expected: ${expectedNextId}`);
        console.log(`   Actual: ${actualNextId}`);
      }
    } catch (error) {
      console.log(`❌ Error generating ID: ${error.message}`);
      
      if (error.message.includes('E11000 duplicate key error')) {
        console.log('\n🔍 DUPLICATE KEY ERROR DETECTED!');
        console.log('This confirms the sequence is not continuing from current value.');
        
        // Check what ID it's trying to generate
        const duplicateMatch = error.message.match(/dup key: { _id: "([^"]+)"/);
        if (duplicateMatch) {
          const duplicateId = duplicateMatch[1];
          console.log(`   Trying to generate: ${duplicateId}`);
          console.log(`   Should be generating: ${expectedNextId}`);
          
          // Extract number from duplicate ID
          const duplicateNumber = parseInt(duplicateId.replace(currentSequence.prefix, ''));
          console.log(`   Duplicate number: ${duplicateNumber}`);
          console.log(`   Current sequence value: ${currentSequence.currentValue}`);
          
          if (duplicateNumber < currentSequence.currentValue) {
            console.log('🚨 PROBLEM: Sequence is generating old numbers!');
          }
        }
      }
    }

    // Check sequence after attempt
    console.log('\n3️⃣ Checking sequence after generation attempt:\n');
    
    const afterSequence = await Sequence.findOne({ collectionName: 'foodtransactions' });
    if (afterSequence) {
      console.log(`📊 Sequence state after attempt:`);
      console.log(`   Current Value: ${afterSequence.currentValue}`);
      console.log(`   Change: ${afterSequence.currentValue - currentSequence.currentValue}`);
      console.log(`   Last Used: ${afterSequence.lastUsed}`);
    }

    // Test with a different collection to see if the issue is specific
    console.log('\n4️⃣ Testing with a different collection:\n');
    
    try {
      const testId = await SequenceService.generateSequenceId('testcollection');
      console.log(`✅ Test collection ID generated: ${testId}`);
    } catch (error) {
      console.log(`❌ Test collection error: ${error.message}`);
    }

    // Show all sequences
    console.log('\n5️⃣ All sequences in database:\n');
    const allSequences = await SequenceService.getAllSequences();
    allSequences.forEach(seq => {
      console.log(`   ${seq.collectionName.padEnd(20)} → ${seq.prefix.padEnd(8)} current: ${seq.currentValue.toString().padStart(3)}`);
    });

    console.log('\n📋 DIAGNOSIS:');
    console.log('If the sequence shows currentValue=13 but generates DGFT001,');
    console.log('then the issue is in the sequence generation logic.');
    console.log('The system should generate DGFT014 (currentValue + 1).');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the test
testSequenceContinuation();
