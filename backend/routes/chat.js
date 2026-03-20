const express = require('express');
const router = express.Router();
const { getChatResponse } = require('../utils/geminiHelper');
const { authenticateUser } = require('../middleware/auth');
const { db } = require('../config/firebase');

router.use(authenticateUser);

router.post('/', async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    // Get pregnancy context
    const pregnancyDoc = await db.collection('pregnancies').doc(req.user.uid).get();
    const pregnancyData = pregnancyDoc.exists ? pregnancyDoc.data() : {};
    
    const startDate = pregnancyData.startDate?.toDate();
    const week = startDate 
      ? Math.floor((new Date() - startDate) / (7 * 24 * 60 * 60 * 1000))
      : 0;

    // Get recent symptoms
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const symptomsSnapshot = await db
      .collection('symptoms')
      .where('userId', '==', req.user.uid)
      .where('date', '>=', sevenDaysAgo)
      .orderBy('date', 'desc')
      .limit(5)
      .get();

    const recentSymptoms = [];
    symptomsSnapshot.forEach(doc => recentSymptoms.push(doc.data().type));

    // Get latest vitals
    const vitalsSnapshot = await db
      .collection('vitals')
      .where('userId', '==', req.user.uid)
      .orderBy('date', 'desc')
      .limit(1)
      .get();

    const latestVitals = vitalsSnapshot.empty ? null : vitalsSnapshot.docs[0].data();

    // Check for emergency keywords
    const emergencyKeywords = ['bleeding', 'severe pain', 'can\'t breathe', 'emergency', 'help', 'contractions', 'cramping'];
    const isUrgent = emergencyKeywords.some(keyword => 
      message.toLowerCase().includes(keyword)
    );

    let aiResponse;

    if (isUrgent) {
      aiResponse = "🚨 This sounds urgent. Please contact your healthcare provider immediately or call emergency services if needed. Your safety and your baby's safety are the top priority.";
    } else {
      aiResponse = await getChatResponse(message, {
        week,
        symptoms: recentSymptoms.join(', ') || 'none',
        recentVitals: latestVitals
      });
    }

    // Save chat history
    await db.collection('chatHistory').add({
      userId: req.user.uid,
      userMessage: message,
      aiResponse: aiResponse,
      timestamp: new Date(),
      context: {
        week,
        symptoms: recentSymptoms
      }
    });

    res.json({
      success: true,
      data: {
        message: aiResponse,
        urgent: isUrgent,
        context: { week, symptoms: recentSymptoms }
      }
    });
  } catch (error) {
    console.error('Chat error:', error);
    next(error);
  }
});

router.get('/history', async (req, res, next) => {
  try {
    const { limit = 20 } = req.query;

    const snapshot = await db
      .collection('chatHistory')
      .where('userId', '==', req.user.uid)
      .orderBy('timestamp', 'desc')
      .limit(parseInt(limit))
      .get();

    const history = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      history.push({
        id: doc.id,
        ...data,
        timestamp: data.timestamp.toDate().toISOString()
      });
    });

    res.json({
      success: true,
      count: history.length,
      data: history.reverse()
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;