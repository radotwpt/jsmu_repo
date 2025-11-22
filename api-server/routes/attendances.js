const express = require('express');
const router = express.Router();

const { 
    createAttendance, 
    getAttendances,
} = require('../controllers/attendanceController');

const { uploadAttendance } = require('../config/storage');
const { protect, authorize } = require('../middleware/authMiddleware');

// Route for creating a new attendance record (for mobile app users)
// 'photo' should be the name of the form field for the file upload
router.route('/')
    .post(
        protect, 
        authorize('Security', 'Komandan Regu'), 
        uploadAttendance.single('photo'), 
        createAttendance
    );

// Route for getting attendance records (for web dashboard admins)
router.route('/')
    .get(
        protect, 
        authorize('Super Admin', 'Admin Proyek'),
        getAttendances
    );

module.exports = router;
