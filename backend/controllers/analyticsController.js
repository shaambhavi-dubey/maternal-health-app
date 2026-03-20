const { db } = require('../config/firebase');

exports.getHealthTrends = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const vitalsSnapshot = await db
      .collection('vitals')
      .where('userId', '==', req.user.uid)
      .where('date', '>=', startDate)
      .orderBy('date', 'asc')
      .get();

    const vitals = [];
    vitalsSnapshot.forEach(doc => {
      const data = doc.data();
      vitals.push({
        date: data.date.toDate().toISOString(),
        weight: data.weight,
        bloodPressure: data.bloodPressure,
        glucose: data.glucose,
        heartRate: data.heartRate
      });
    });

    const trends = {
      weight: calculateTrend(vitals.map(v => v.weight).filter(Boolean)),
      bloodPressure: {
        systolic: calculateTrend(vitals.map(v => v.bloodPressure?.systolic).filter(Boolean)),
        diastolic: calculateTrend(vitals.map(v => v.bloodPressure?.diastolic).filter(Boolean))
      },
      glucose: calculateTrend(vitals.map(v => v.glucose).filter(Boolean)),
      heartRate: calculateTrend(vitals.map(v => v.heartRate).filter(Boolean)),
      dataPoints: vitals
    };

    res.json({
      success: true,
      period: ⁠ ${days} days ⁠,
      data: trends
    });
  } catch (error) {
    next(error);
  }
};

exports.getSymptomAnalysis = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const symptomsSnapshot = await db
      .collection('symptoms')
      .where('userId', '==', req.user.uid)
      .where('date', '>=', startDate)
      .get();

    const symptoms = [];
    symptomsSnapshot.forEach(doc => {
      const data = doc.data();
      symptoms.push({
        type: data.type,
        severity: data.severity,
        date: data.date.toDate().toISOString()
      });
    });

    const analysis = {};
    symptoms.forEach(symptom => {
      if (!analysis[symptom.type]) {
        analysis[symptom.type] = {
          count: 0,
          avgSeverity: 0,
          totalSeverity: 0,
          dates: []
        };
      }
      analysis[symptom.type].count++;
      analysis[symptom.type].totalSeverity += symptom.severity;
      analysis[symptom.type].dates.push(symptom.date);
    });

    Object.keys(analysis).forEach(type => {
      analysis[type].avgSeverity = 
        Math.round((analysis[type].totalSeverity / analysis[type].count) * 10) / 10;
      delete analysis[type].totalSeverity;
    });

    const mostCommon = Object.entries(analysis)
      .sort((a, b) => b[1].count - a[1].count)[0];

    res.json({
      success: true,
      data: {
        period: ⁠ ${days} days ⁠,
        totalSymptoms: symptoms.length,
        byType: analysis,
        mostCommon: mostCommon ? {
          type: mostCommon[0],
          ...mostCommon[1]
        } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.generateReport = async (req, res, next) => {
  try {
    const [vitalsSnap, symptomsSnap, appointmentsSnap, pregnancyDoc, userDoc] = await Promise.all([
      db.collection('vitals').where('userId', '==', req.user.uid).orderBy('date', 'desc').limit(30).get(),
      db.collection('symptoms').where('userId', '==', req.user.uid).orderBy('date', 'desc').limit(30).get(),
      db.collection('appointments').where('userId', '==', req.user.uid).orderBy('date', 'desc').get(),
      db.collection('pregnancies').doc(req.user.uid).get(),
      db.collection('users').doc(req.user.uid).get()
    ]);

    const vitals = [];
    vitalsSnap.forEach(doc => {
      const data = doc.data();
      vitals.push({
        ...data,
        date: data.date.toDate().toISOString()
      });
    });

    const symptoms = [];
    symptomsSnap.forEach(doc => {
      const data = doc.data();
      symptoms.push({
        ...data,
        date: data.date.toDate().toISOString()
      });
    });

    const appointments = [];
    appointmentsSnap.forEach(doc => {
      const data = doc.data();
      const apptDate = data.date.toDate();
      appointments.push({
        ...data,
        date: apptDate.toISOString(),
        isPast: apptDate < new Date()
      });
    });

    const pregnancyData = pregnancyDoc.exists ? {
      ...pregnancyDoc.data(),
      dueDate: pregnancyDoc.data().dueDate.toDate().toISOString(),
      startDate: pregnancyDoc.data().startDate.toDate().toISOString()
    } : null;

    const report = {
      generatedAt: new Date().toISOString(),
      user: userDoc.exists ? userDoc.data() : null,
      pregnancy: pregnancyData,
      summary: {
        vitalsCount: vitals.length,
        symptomsCount: symptoms.length,
        upcomingAppointments: appointments.filter(a => !a.isPast).length,
        pastAppointments: appointments.filter(a => a.isPast).length
      },
      recentVitals: vitals.slice(0, 5),
      recentSymptoms: symptoms.slice(0, 5),
      upcomingAppointments: appointments.filter(a => !a.isPast).slice(0, 5)
    };

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    next(error);
  }
};

function calculateTrend(values) {
  if (values.length < 2) return 'insufficient_data';
  
  const recentCount = Math.min(7, values.length);
  const recent = values.slice(0, recentCount).reduce((a, b) => a + b, 0) / recentCount;
  const older = values.slice(recentCount).reduce((a, b) => a + b, 0) / Math.max(1, values.length - recentCount);
  
  if (values.length < 7) return 'stable';
  
  const change = ((recent - older) / older) * 100;
  
  if (Math.abs(change) < 2) return 'stable';
  return change > 0 ? 'increasing' : 'decreasing';
}