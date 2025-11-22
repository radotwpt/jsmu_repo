const express = require('express');
const router = express.Router();

const {
    triggerSignal,
    getSignalLogs
} = require('../controllers/emergencyController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Route for a Security user to trigger a signal
router.route('/signal')
    .post(protect, authorize('Security'), triggerSignal);

// Route for Admins to get the history of all signals
router.route('/logs')
    .get(protect, authorize('Super Admin'), getSignalLogs);

module.exports = router;
