const express = require('express');
const router = express.Router();
const {
  addAppointment,
  getAppointments,
  updateAppointment,
  deleteAppointment
} = require('../controllers/appointmentsController');
const { authenticateUser } = require('../middleware/auth');

router.use(authenticateUser);

router.post('/', addAppointment);
router.get('/', getAppointments);
router.put('/:id', updateAppointment);
router.delete('/:id', deleteAppointment);

module.exports = router;