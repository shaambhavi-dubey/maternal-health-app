require('dotenv').config();
const { admin, db } = require('./config/firebase');

async function testFirebase() {
  try {
    console.log('🔥 Testing Firebase connection...\n');

    // Test Firestore write
    const testRef = await db.collection('test').add({
      message: 'Hello Firebase!',
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
    console.log('✅ Firestore write successful:', testRef.id);

    // Test Firestore read
    const doc = await db.collection('test').doc(testRef.id).get();
    console.log('✅ Firestore read successful:', doc.data().message);

    // Test Auth
    try {
      const userRecord = await admin.auth().createUser({
        email: `test${Date.now()}@example.com`,
        password: 'test123456',
        displayName: 'Test User'
      });
      console.log('✅ Auth user created:', userRecord.uid);
      
      await admin.auth().deleteUser(userRecord.uid);
      console.log('✅ Auth user deleted');
    } catch (authError) {
      if (authError.code === 'auth/email-already-exists') {
        console.log('✅ Auth working (user exists)');
      } else {
        throw authError;
      }
    }

    // Clean up
    await db.collection('test').doc(testRef.id).delete();
    console.log('✅ Test data cleaned up\n');

    console.log('✅ All Firebase tests passed! 🎉\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Firebase test failed:', error);
    process.exit(1);
  }
}

testFirebase();