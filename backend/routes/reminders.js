const express = require('express');
const router = express.Router();
const {
  addReminder,
  getReminders,
  updateReminder,
  deleteReminder
} = require('../controllers/remindersController');
const { authenticateUser } = require('../middleware/auth');

router.use(authenticateUser);

router.post('/', addReminder);
router.get('/', getReminders);
router.put('/:id', updateReminder);
router.delete('/:id', deleteReminder);

module.exports = router;