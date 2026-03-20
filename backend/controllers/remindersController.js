const { db, admin } = require('../config/firebase');

exports.addReminder = async (req, res, next) => {
  try {
    const {
      title,
      description,
      time,
      frequency,
      days,
      active
    } = req.body;

    if (!title || !time) {
      return res.status(400).json({
        success: false,
        error: 'Title and time are required'
      });
    }

    const reminderData = {
      userId: req.user.uid,
      title,
      description: description || '',
      time,
      frequency: frequency || 'daily',
      days: days || [],
      active: active !== undefined ? active : true,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };

    const docRef = await db.collection('reminders').add(reminderData);

    res.status(201).json({
      success: true,
      message: 'Reminder created successfully',
      data: {
        id: docRef.id,
        ...reminderData
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getReminders = async (req, res, next) => {
  try {
    const { active } = req.query;

    let query = db
      .collection('reminders')
      .where('userId', '==', req.user.uid)
      .orderBy('time', 'asc');

    const snapshot = await query.get();

    let reminders = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      if (active === undefined || data.active === (active === 'true')) {
        reminders.push({
          id: doc.id,
          ...data
        });
      }
    });

    res.json({
      success: true,
      count: reminders.length,
      data: reminders
    });
  } catch (error) {
    next(error);
  }
};

exports.updateReminder = async (req, res, next) => {
  try {
    const doc = await db.collection('reminders').doc(req.params.id).get();

    if (!doc.exists || doc.data().userId !== req.user.uid) {
      return res.status(404).json({
        success: false,
        error: 'Reminder not found'
      });
    }

    const updates = {
      ...req.body,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    await db.collection('reminders').doc(req.params.id).update(updates);

    res.json({
      success: true,
      message: 'Reminder updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteReminder = async (req, res, next) => {
  try {
    const doc = await db.collection('reminders').doc(req.params.id).get();

    if (!doc.exists || doc.data().userId !== req.user.uid) {
      return res.status(404).json({
        success: false,
        error: 'Reminder not found'
      });
    }

    await db.collection('reminders').doc(req.params.id).delete();

    res.json({
      success: true,
      message: 'Reminder deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};