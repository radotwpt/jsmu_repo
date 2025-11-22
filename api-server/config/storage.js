const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create a function to ensure directory exists
const ensureDir = (dirPath) => {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
};

// Configure storage for attendance photos
const attendanceStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'uploads/attendances';
        ensureDir(dir);
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        // Create a unique filename: fieldname-timestamp.ext
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Configure storage for report attachments
const reportStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'uploads/reports';
        ensureDir(dir);
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter to allow only images
const imageFileFilter = (req, file, cb) => {
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
        return cb(new Error('You can only upload image files!'), false);
    }
    cb(null, true);
};

const uploadAttendance = multer({ storage: attendanceStorage, fileFilter: imageFileFilter });
const uploadReport = multer({ storage: reportStorage, fileFilter: imageFileFilter });

module.exports = { uploadAttendance, uploadReport };
