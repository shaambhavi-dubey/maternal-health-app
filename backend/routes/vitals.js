const express = require('express');
const router = express.Router();
const {
  addVital,
  getVitals,
  getVitalById,
  updateVital,
  deleteVital
} = require('../controllers/vitalsController');
const { authenticateUser } = require('../middleware/auth');

router.use(authenticateUser);

router.post('/', addVital);
router.get('/', getVitals);
router.get('/:id', getVitalById);
router.put('/:id', updateVital);
router.delete('/:id', deleteVital);

module.exports = router;