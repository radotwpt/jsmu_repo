const express = require('express');
const router = express.Router();

const { 
    createReport,
    getReports,
    getReportById,
} = require('../controllers/reportController');

const { uploadReport } = require('../config/storage');
const { protect, authorize } = require('../middleware/authMiddleware');

// Route for creating a new report (for mobile app users)
// 'photos' is the field name, 10 is the max number of files.
router.route('/')
    .post(
        protect,
        authorize('Security', 'Komandan Regu'), 
        uploadReport.array('photos', 10), 
        createReport
    );

// Route for getting reports (for web dashboard admins)
router.route('/')
    .get(
        protect, 
        authorize('Super Admin', 'Admin Proyek'),
        getReports
    );

// Route for getting a single report
router.route('/:id')
    .get(
        protect,
        authorize('Super Admin', 'Admin Proyek', 'Komandan Regu'),
        getReportById
    );

module.exports = router;
