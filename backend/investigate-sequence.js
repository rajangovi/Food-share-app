// Investigate the sequence issue
import mongoose from 'mongoose';
import Sequence from './models/Sequence.js';
import FoodTransaction from './models/FoodTransaction.js';
import dotenv from 'dotenv';

dotenv.config();

async function investigateSequence() {
  console.log('🔍 Investigating Sequence Issue\n');

  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database\n');

    // 1. Check all sequence documents for foodtransactions
    console.log('1️⃣ Checking all sequence documents:\n');
    
    const allSequences = await Sequence.find({});
    console.log(`Found ${allSequences.length} sequence documents:`);
    
    allSequences.forEach((seq, index) => {
      console.log(`   ${index + 1}. ${seq.collectionName} → ${seq.prefix} (current: ${seq.currentValue})`);
      if (seq.collectionName === 'foodtransactions') {
        console.log(`      📊 FoodTransaction sequence details:`);
        console.log(`         ID: ${seq._id}`);
        console.log(`         Created: ${seq.createdAt}`);
        console.log(`         Updated: ${seq.updatedAt}`);
        console.log(`         Last Used: ${seq.lastUsed}`);
      }
    });

    // 2. Check for duplicate sequence documents
    console.log('\n2️⃣ Checking for duplicate sequences:\n');
    
    const duplicateCheck = await Sequence.aggregate([
      { $group: { _id: '$collectionName', count: { $sum: 1 }, docs: { $push: '$$ROOT' } } },
      { $match: { count: { $gt: 1 } } }
    ]);
    
    if (duplicateCheck.length > 0) {
      console.log('🚨 DUPLICATE SEQUENCES FOUND:');
      duplicateCheck.forEach(dup => {
        console.log(`   Collection: ${dup._id} has ${dup.count} sequences`);
        dup.docs.forEach((doc, index) => {
          console.log(`      ${index + 1}. ID: ${doc._id}, currentValue: ${doc.currentValue}, created: ${doc.createdAt}`);
        });
      });
    } else {
      console.log('✅ No duplicate sequences found');
    }

    // 3. Check existing FoodTransaction documents
    console.log('\n3️⃣ Checking existing FoodTransaction documents:\n');
    
    const existingFoods = await FoodTransaction.find({}).sort({ _id: 1 }).limit(10);
    console.log(`Found ${existingFoods.length} existing food transactions:`);
    
    existingFoods.forEach((food, index) => {
      console.log(`   ${index + 1}. ${food._id} (${food.name || 'No name'})`);
    });

    // 4. Check the highest ID number in use
    console.log('\n4️⃣ Analyzing ID patterns:\n');
    
    const allFoodIds = await FoodTransaction.find({}, { _id: 1 }).lean();
    const dgftIds = allFoodIds
      .map(f => f._id)
      .filter(id => id.startsWith('DGFT'))
      .map(id => {
        const match = id.match(/DGFT(\d+)/);
        return match ? parseInt(match[1]) : 0;
      })
      .filter(num => num > 0)
      .sort((a, b) => b - a);

    if (dgftIds.length > 0) {
      console.log(`📊 DGFT ID analysis:`);
      console.log(`   Highest number in use: ${dgftIds[0]}`);
      console.log(`   Lowest number in use: ${dgftIds[dgftIds.length - 1]}`);
      console.log(`   Total DGFT documents: ${dgftIds.length}`);
      console.log(`   Current sequence value: ${allSequences.find(s => s.collectionName === 'foodtransactions')?.currentValue || 'N/A'}`);
      
      const currentSeqValue = allSequences.find(s => s.collectionName === 'foodtransactions')?.currentValue || 0;
      if (dgftIds[0] > currentSeqValue) {
        console.log(`🚨 PROBLEM: Highest ID (${dgftIds[0]}) > sequence value (${currentSeqValue})`);
        console.log(`   This will cause duplicate key errors!`);
        console.log(`   Sequence should be set to at least ${dgftIds[0]}`);
      } else {
        console.log(`✅ Sequence value is higher than existing IDs`);
      }
    } else {
      console.log('ℹ️ No DGFT IDs found in database');
    }

    // 5. Check if DGFT001 exists
    console.log('\n5️⃣ Checking specific ID DGFT001:\n');
    
    const dgft001 = await FoodTransaction.findById('DGFT001');
    if (dgft001) {
      console.log('🔍 DGFT001 exists:');
      console.log(`   Name: ${dgft001.name}`);
      console.log(`   Status: ${dgft001.status}`);
      console.log(`   Created: ${dgft001.createdAt}`);
      console.log('   This explains the duplicate key error!');
    } else {
      console.log('✅ DGFT001 does not exist');
    }

    // 6. Suggest fix
    console.log('\n6️⃣ Recommended fix:\n');
    
    if (dgftIds.length > 0) {
      const maxId = dgftIds[0];
      const currentSeq = allSequences.find(s => s.collectionName === 'foodtransactions');
      
      if (currentSeq && maxId >= currentSeq.currentValue) {
        console.log(`🔧 RECOMMENDED ACTION:`);
        console.log(`   Update sequence currentValue from ${currentSeq.currentValue} to ${maxId + 1}`);
        console.log(`   This will ensure next ID is DGFT${(maxId + 1).toString().padStart(3, '0')}`);
        
        // Optionally apply the fix
        console.log('\n   Applying fix...');
        await Sequence.findOneAndUpdate(
          { collectionName: 'foodtransactions' },
          { 
            $set: { 
              currentValue: maxId,
              lastUsed: new Date()
            }
          }
        );
        console.log(`✅ Sequence updated to currentValue: ${maxId}`);
        console.log(`   Next ID will be: DGFT${(maxId + 1).toString().padStart(3, '0')}`);
      }
    }

  } catch (error) {
    console.error('❌ Investigation failed:', error.message);
    console.error(error);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the investigation
investigateSequence();
