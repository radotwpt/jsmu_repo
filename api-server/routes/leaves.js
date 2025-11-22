const express = require('express');
const router = express.Router();

const {
    requestLeave,
    getLeaveRequests,
    updateLeaveStatus
} = require('../controllers/leaveController');

const { protect, authorize } = require('../middleware/authMiddleware');

// For admins to get all leave requests
router.route('/')
    .get(protect, authorize('Super Admin', 'Admin Proyek'), getLeaveRequests);

// For mobile users to submit a new leave request
router.route('/')
    .post(protect, authorize('Security', 'Komandan Regu'), requestLeave);

// For admins to approve or reject a leave request
router.route('/:id/status')
    .put(protect, authorize('Super Admin', 'Admin Proyek'), updateLeaveStatus);

module.exports = router;
