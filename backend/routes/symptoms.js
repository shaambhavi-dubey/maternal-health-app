const express = require('express');
const router = express.Router();
const {
  addSymptom,
  getSymptoms,
  updateSymptom,
  deleteSymptom
} = require('../controllers/symptomsController');
const { authenticateUser } = require('../middleware/auth');

router.use(authenticateUser);

router.post('/', addSymptom);
router.get('/', getSymptoms);
router.put('/:id', updateSymptom);
router.delete('/:id', deleteSymptom);

module.exports = router;