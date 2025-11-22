const db = require('../config/db');

// @desc    Create a new attendance record
// @route   POST /api/attendances
// @access  Private (Security, Komandan Regu)
const createAttendance = async (req, res) => {
    // The user ID should come from the authenticated user token
    const userId = req.user.id; 
    const { project_id, type, latitude, longitude } = req.body;

    if (!project_id || !type || !latitude || !longitude) {
        return res.status(400).json({ message: 'Project ID, type, latitude, and longitude are required.' });
    }

    if (!req.file) {
        return res.status(400).json({ message: 'Selfie photo is required.' });
    }

    try {
        const newAttendance = {
            user_id: userId,
            project_id,
            type, // 'Masuk' or 'Keluar'
            photo_path: req.file.path.replace(/\\/g, "/"), // Standardize path for DB
            latitude,
            longitude,
            timestamp: new Date(),
            sync_status: 'Terkirim', // Assumes online, offline handling is on client
            created_at: new Date(),
            updated_at: new Date(),
        };

        const [result] = await db.query('INSERT INTO attendances SET ?', newAttendance);
        
        res.status(201).json({
            message: 'Attendance created successfully',
            attendanceId: result.insertId
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get attendance records with filters
// @route   GET /api/attendances
// @access  Private (Admin Proyek, Super Admin)
const getAttendances = async (req, res) => {
    // Build query with filters
    let query = `
        SELECT 
            a.id, 
            a.type, 
            a.photo_path, 
            a.latitude, 
            a.longitude, 
            a.timestamp,
            u.name as userName,
            p.name as projectName
        FROM attendances a
        JOIN users u ON a.user_id = u.id
        JOIN projects p ON a.project_id = p.id
    `;

    const filters = [];
    const params = [];

    if (req.query.projectId) {
        filters.push('a.project_id = ?');
        params.push(req.query.projectId);
    }
    if (req.query.userId) {
        filters.push('a.user_id = ?');
        params.push(req.query.userId);
    }
    if (req.query.startDate && req.query.endDate) {
        filters.push('DATE(a.timestamp) BETWEEN ? AND ?');
        params.push(req.query.startDate, req.query.endDate);
    }

    if (filters.length > 0) {
        query += ' WHERE ' + filters.join(' AND ');
    }

    query += ' ORDER BY a.timestamp DESC';

    try {
        const [attendances] = await db.query(query, params);
        res.json(attendances);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = {
    createAttendance,
    getAttendances,
};
