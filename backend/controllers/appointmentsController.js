const { db, admin } = require('../config/firebase');

exports.addAppointment = async (req, res, next) => {
  try {
    const {
      title,
      doctorName,
      location,
      date,
      time,
      notes,
      reminderBefore
    } = req.body;

    if (!title || !date) {
      return res.status(400).json({
        success: false,
        error: 'Title and date are required'
      });
    }

    const appointmentData = {
      userId: req.user.uid,
      title,
      doctorName: doctorName || '',
      location: location || '',
      date: new Date(date),
      time: time || '',
      notes: notes || '',
      reminderBefore: reminderBefore || 60,
      completed: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection('appointments').add(appointmentData);

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: {
        id: docRef.id,
        ...appointmentData
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getAppointments = async (req, res, next) => {
  try {
    const { upcoming, past } = req.query;

    let query = db
      .collection('appointments')
      .where('userId', '==', req.user.uid)
      .orderBy('date', 'desc');

    const snapshot = await query.get();

    let appointments = [];
    const now = new Date();

    snapshot.forEach(doc => {
      const data = doc.data();
      const appointmentDate = data.date.toDate();
      
      if (upcoming && appointmentDate < now) return;
      if (past && appointmentDate >= now) return;
      
      appointments.push({
        id: doc.id,
        ...data,
        date: appointmentDate.toISOString()
      });
    });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

exports.updateAppointment = async (req, res, next) => {
  try {
    const doc = await db.collection('appointments').doc(req.params.id).get();

    if (!doc.exists || doc.data().userId !== req.user.uid) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found'
      });
    }

    const updates = { ...req.body };
    if (req.body.date) {
      updates.date = new Date(req.body.date);
    }
    updates.updatedAt = admin.firestore.FieldValue.serverTimestamp();

    await db.collection('appointments').doc(req.params.id).update(updates);

    res.json({
      success: true,
      message: 'Appointment updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteAppointment = async (req, res, next) => {
  try {
    const doc = await db.collection('appointments').doc(req.params.id).get();

    if (!doc.exists || doc.data().userId !== req.user.uid) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found'
      });
    }

    await db.collection('appointments').doc(req.params.id).delete();

    res.json({
      success: true,
      message: 'Appointment deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};