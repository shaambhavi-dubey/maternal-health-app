const { db, admin } = require('../config/firebase');

exports.addVital = async (req, res, next) => {
  try {
    const {
      weight,
      bloodPressureSystolic,
      bloodPressureDiastolic,
      glucose,
      heartRate,
      temperature,
      date,
      notes
    } = req.body;

    const vitalData = {
      userId: req.user.uid,
      weight: weight || null,
      bloodPressure: {
        systolic: bloodPressureSystolic || null,
        diastolic: bloodPressureDiastolic || null
      },
      glucose: glucose || null,
      heartRate: heartRate || null,
      temperature: temperature || null,
      date: date ? new Date(date) : new Date(),
      notes: notes || '',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection('vitals').add(vitalData);

    res.status(201).json({
      success: true,
      message: 'Vital record added successfully',
      data: {
        id: docRef.id,
        ...vitalData
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getVitals = async (req, res, next) => {
  try {
    const { startDate, endDate, limit = 50 } = req.query;

    let query = db
      .collection('vitals')
      .where('userId', '==', req.user.uid)
      .orderBy('date', 'desc')
      .limit(parseInt(limit));

    const snapshot = await query.get();

    let vitals = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      vitals.push({
        id: doc.id,
        ...data,
        date: data.date.toDate().toISOString()
      });
    });

    if (startDate) {
      vitals = vitals.filter(v => new Date(v.date) >= new Date(startDate));
    }
    if (endDate) {
      vitals = vitals.filter(v => new Date(v.date) <= new Date(endDate));
    }

    res.json({
      success: true,
      count: vitals.length,
      data: vitals
    });
  } catch (error) {
    next(error);
  }
};

exports.getVitalById = async (req, res, next) => {
  try {
    const doc = await db.collection('vitals').doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Vital record not found'
      });
    }

    if (doc.data().userId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    const data = doc.data();
    res.json({
      success: true,
      data: {
        id: doc.id,
        ...data,
        date: data.date.toDate().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.updateVital = async (req, res, next) => {
  try {
    const doc = await db.collection('vitals').doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Vital record not found'
      });
    }

    if (doc.data().userId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    const updates = { ...req.body };
    if (req.body.bloodPressureSystolic || req.body.bloodPressureDiastolic) {
      updates.bloodPressure = {
        systolic: req.body.bloodPressureSystolic || doc.data().bloodPressure?.systolic,
        diastolic: req.body.bloodPressureDiastolic || doc.data().bloodPressure?.diastolic
      };
      delete updates.bloodPressureSystolic;
      delete updates.bloodPressureDiastolic;
    }
    if (req.body.date) {
      updates.date = new Date(req.body.date);
    }
    updates.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await db.collection('vitals').doc(req.params.id).update(updates);

    res.json({
      success: true,
      message: 'Vital record updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteVital = async (req, res, next) => {
  try {
    const doc = await db.collection('vitals').doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Vital record not found'
      });
    }

    if (doc.data().userId !== req.user.uid) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    await db.collection('vitals').doc(req.params.id).delete();

    res.json({
      success: true,
      message: 'Vital record deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};