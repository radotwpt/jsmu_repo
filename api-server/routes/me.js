const express = require('express');
const router = express.Router();

const {
    getMyAssignments,
    getMyAttendances,
    getMyReports,
    getMyLeaveRequests
} = require('../controllers/meController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Middleware to protect all routes in this file
router.use(protect, authorize('Security', 'Komandan Regu'));

// Define routes
router.get('/assignments', getMyAssignments);
router.get('/attendances', getMyAttendances);
router.get('/reports', getMyReports);
router.get('/leaves', getMyLeaveRequests);

module.exports = router;
