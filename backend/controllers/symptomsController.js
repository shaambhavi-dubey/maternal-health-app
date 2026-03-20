const { db, admin } = require('../config/firebase');

exports.addSymptom = async (req, res, next) => {
  try {
    const { type, severity, description, date } = req.body;

    if (!type || !severity) {
      return res.status(400).json({
        success: false,
        error: 'Type and severity are required'
      });
    }

    const symptomData = {
      userId: req.user.uid,
      type,
      severity,
      description: description || '',
      date: date ? new Date(date) : new Date(),
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection('symptoms').add(symptomData);

    res.status(201).json({
      success: true,
      message: 'Symptom logged successfully',
      data: {
        id: docRef.id,
        ...symptomData
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getSymptoms = async (req, res, next) => {
  try {
    const { type, limit = 100 } = req.query;

    let query = db
      .collection('symptoms')
      .where('userId', '==', req.user.uid)
      .orderBy('date', 'desc')
      .limit(parseInt(limit));

    const snapshot = await query.get();

    let symptoms = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      if (!type || data.type === type) {
        symptoms.push({
          id: doc.id,
          ...data,
          date: data.date.toDate().toISOString()
        });
      }
    });

    res.json({
      success: true,
      count: symptoms.length,
      data: symptoms
    });
  } catch (error) {
    next(error);
  }
};

exports.updateSymptom = async (req, res, next) => {
  try {
    const doc = await db.collection('symptoms').doc(req.params.id).get();

    if (!doc.exists || doc.data().userId !== req.user.uid) {
      return res.status(404).json({
        success: false,
        error: 'Symptom not found'
      });
    }

    const updates = { ...req.body };
    if (req.body.date) {
      updates.date = new Date(req.body.date);
    }
    updates.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await db.collection('symptoms').doc(req.params.id).update(updates);

    res.json({
      success: true,
      message: 'Symptom updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteSymptom = async (req, res, next) => {
  try {
    const doc = await db.collection('symptoms').doc(req.params.id).get();

    if (!doc.exists || doc.data().userId !== req.user.uid) {
      return res.status(404).json({
        success: false,
        error: 'Symptom not found'
      });
    }

    await db.collection('symptoms').doc(req.params.id).delete();

    res.json({
      success: true,
      message: 'Symptom deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};