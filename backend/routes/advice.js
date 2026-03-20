const express = require('express');
const router = express.Router();
const { getPersonalizedAdvice } = require('../utils/geminiHelper');
const { authenticateUser } = require('../middleware/auth');
const { db } = require('../config/firebase');

router.use(authenticateUser);

router.get('/', async (req, res, next) => {
  try {
    const pregnancyDoc = await db.collection('pregnancies').doc(req.user.uid).get();

    if (!pregnancyDoc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Pregnancy information not found. Please update your profile.'
      });
    }

    const pregnancyData = pregnancyDoc.data();
    const startDate = pregnancyData.startDate.toDate();
    const today = new Date();
    const weeksPassed = Math.floor((today - startDate) / (7 * 24 * 60 * 60 * 1000));

    // Get recent symptoms
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const symptomsSnapshot = await db
      .collection('symptoms')
      .where('userId', '==', req.user.uid)
      .where('date', '>=', sevenDaysAgo)
      .get();

    const symptoms = [];
    symptomsSnapshot.forEach(doc => symptoms.push(doc.data().type));

    // Get latest vitals
    const vitalsSnapshot = await db
      .collection('vitals')
      .where('userId', '==', req.user.uid)
      .orderBy('date', 'desc')
      .limit(1)
      .get();

    const latestVitals = vitalsSnapshot.empty ? null : vitalsSnapshot.docs[0].data();

    const advice = await getPersonalizedAdvice({
      week: weeksPassed,
      symptoms: symptoms.join(', '),
      recentVitals: latestVitals,
      healthConditions: pregnancyData.healthConditions?.join(', ')
    });

    res.json({
      success: true,
      data: {
        pregnancyWeek: weeksPassed,
        advice,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;