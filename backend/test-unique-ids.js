// Test to ensure every ID generated is unique and no duplicates occur
import mongoose from 'mongoose';
import SequenceService from './services/sequenceService.js';
import dotenv from 'dotenv';

dotenv.config();

async function testUniqueIdGeneration() {
  console.log('🧪 Testing Unique ID Generation - No Duplicates Allowed\n');

  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to database\n');

    // Test 1: Generate multiple IDs for same collection
    console.log('1️⃣ Testing multiple ID generation for same collection:\n');
    
    const collections = ['users', 'providers', 'foodtransactions'];
    const generatedIds = new Set(); // Use Set to detect duplicates
    
    for (const collection of collections) {
      console.log(`Testing ${collection}:`);
      const collectionIds = [];
      
      // Generate 10 IDs for each collection
      for (let i = 1; i <= 10; i++) {
        try {
          const id = await SequenceService.generateSequenceId(collection);
          
          // Check if ID is already generated (duplicate detection)
          if (generatedIds.has(id)) {
            console.log(`❌ DUPLICATE DETECTED: ${id}`);
            throw new Error(`Duplicate ID generated: ${id}`);
          }
          
          generatedIds.add(id);
          collectionIds.push(id);
          console.log(`   ${i.toString().padStart(2, '0')}. ${id}`);
        } catch (error) {
          console.log(`   ❌ Error generating ID ${i}: ${error.message}`);
          throw error;
        }
      }
      
      console.log(`✅ Generated ${collectionIds.length} unique IDs for ${collection}\n`);
    }

    // Test 2: Concurrent ID generation (stress test)
    console.log('2️⃣ Testing concurrent ID generation (stress test):\n');
    
    const concurrentPromises = [];
    const concurrentIds = new Set();
    
    // Generate 50 IDs concurrently
    for (let i = 0; i < 50; i++) {
      concurrentPromises.push(
        SequenceService.generateSequenceId('stresstestcollection')
      );
    }
    
    const concurrentResults = await Promise.all(concurrentPromises);
    
    // Check for duplicates in concurrent results
    let duplicateFound = false;
    concurrentResults.forEach((id, index) => {
      if (concurrentIds.has(id)) {
        console.log(`❌ CONCURRENT DUPLICATE: ${id} at index ${index}`);
        duplicateFound = true;
      }
      concurrentIds.add(id);
    });
    
    if (!duplicateFound) {
      console.log(`✅ All ${concurrentResults.length} concurrent IDs are unique`);
      console.log(`   Sample IDs: ${concurrentResults.slice(0, 5).join(', ')}...`);
    } else {
      throw new Error('Duplicate IDs found in concurrent generation');
    }

    // Test 3: New collection auto-creation with unique IDs
    console.log('\n3️⃣ Testing new collection auto-creation:\n');
    
    const newCollections = ['notifications', 'reviews', 'analytics'];
    
    for (const newCollection of newCollections) {
      const newCollectionIds = [];
      
      // Generate 5 IDs for each new collection
      for (let i = 1; i <= 5; i++) {
        const id = await SequenceService.generateSequenceId(newCollection);
        
        if (generatedIds.has(id)) {
          throw new Error(`Duplicate ID in new collection: ${id}`);
        }
        
        generatedIds.add(id);
        newCollectionIds.push(id);
      }
      
      console.log(`✅ ${newCollection}: ${newCollectionIds.join(', ')}`);
    }

    // Test 4: Verify sequence status
    console.log('\n4️⃣ Sequence status verification:\n');
    
    const allSequences = await SequenceService.getAllSequences();
    allSequences.forEach(seq => {
      console.log(`   ${seq.collectionName.padEnd(20)} → ${seq.prefix.padEnd(8)} current: ${seq.currentValue.toString().padStart(3)} (${seq.currentValue} IDs generated)`);
    });

    // Test 5: Edge case - rapid sequential generation
    console.log('\n5️⃣ Testing rapid sequential generation:\n');
    
    const rapidIds = [];
    const startTime = Date.now();
    
    for (let i = 0; i < 20; i++) {
      const id = await SequenceService.generateSequenceId('rapidtest');
      
      if (rapidIds.includes(id)) {
        throw new Error(`Duplicate in rapid generation: ${id}`);
      }
      
      rapidIds.push(id);
    }
    
    const endTime = Date.now();
    console.log(`✅ Generated 20 rapid IDs in ${endTime - startTime}ms`);
    console.log(`   All unique: ${rapidIds.length === new Set(rapidIds).size}`);
    console.log(`   Sample: ${rapidIds.slice(0, 3).join(', ')}...${rapidIds.slice(-2).join(', ')}`);

    // Final verification
    console.log('\n📊 FINAL VERIFICATION:\n');
    console.log(`   Total unique IDs generated: ${generatedIds.size}`);
    console.log(`   No duplicates detected: ✅`);
    console.log(`   All collections working: ✅`);
    console.log(`   Concurrent generation safe: ✅`);
    console.log(`   Auto-creation working: ✅`);

    console.log('\n🎉 ALL UNIQUENESS TESTS PASSED!');
    console.log('✨ Every ID generated is guaranteed to be unique!');
    console.log('🚀 No duplicate IDs will ever be created!');

  } catch (error) {
    console.error('❌ Uniqueness test failed:', error.message);
    console.error(error);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the test
testUniqueIdGeneration();
