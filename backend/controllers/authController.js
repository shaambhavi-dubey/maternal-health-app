const { admin, db } = require('../config/firebase');

exports.registerUser = async (req, res, next) => {
  try {
    const { email, password, name, phoneNumber } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: 'Email, password, and name are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters'
      });
    }

    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: name
    });

    await db.collection('users').doc(userRecord.uid).set({
      uid: userRecord.uid,
      email,
      name,
      phoneNumber: phoneNumber || null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    const token = await admin.auth().createCustomToken(userRecord.uid);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        uid: userRecord.uid,
        email,
        name,
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.code === 'auth/email-already-exists') {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }
    
    if (error.code === 'auth/invalid-email') {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format'
      });
    }
    
    next(error);
  }
};

exports.loginUser = async (req, res, next) => {
  try {
    const { uid } = req.body;

    if (!uid) {
      return res.status(400).json({
        success: false,
        error: 'User ID required'
      });
    }

    const userDoc = await db.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'User profile not found'
      });
    }

    res.json({
      success: true,
      data: userDoc.data()
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserProfile = async (req, res, next) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.uid).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Profile not found'
      });
    }

    const pregnancyDoc = await db
      .collection('pregnancies')
      .doc(req.user.uid)
      .get();

    const profile = {
      ...userDoc.data(),
      pregnancy: pregnancyDoc.exists ? pregnancyDoc.data() : null
    };

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

exports.updateUserProfile = async (req, res, next) => {
  try {
    const { name, phoneNumber, pregnancy } = req.body;

    const updates = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    if (name) updates.name = name;
    if (phoneNumber) updates.phoneNumber = phoneNumber;

    await db.collection('users').doc(req.user.uid).update(updates);

    if (pregnancy) {
      const { dueDate, startDate, bloodType, healthConditions } = pregnancy;
      
      await db.collection('pregnancies').doc(req.user.uid).set({
        userId: req.user.uid,
        dueDate: new Date(dueDate),
        startDate: new Date(startDate),
        bloodType: bloodType || null,
        healthConditions: healthConditions || [],
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    next(error);
  }
};