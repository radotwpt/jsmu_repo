const db = require('../config/db');

// @desc    Get the current user's assigned projects and roles
// @route   GET /api/me/assignments
// @access  Private (Security, Komandan Regu)
const getMyAssignments = async (req, res) => {
    const userId = req.user.id;
    try {
        const query = `
            SELECT 
                p.id as project_id,
                p.name as project_name,
                p.description as project_description,
                p.latitude,
                p.longitude,
                p.radius,
                ua.reports_to_user_id,
                supervisor.name as supervisor_name
            FROM user_assignments ua
            JOIN projects p ON ua.project_id = p.id
            LEFT JOIN users supervisor ON ua.reports_to_user_id = supervisor.id
            WHERE ua.user_id = ?
        `;
        const [assignments] = await db.query(query, [userId]);
        res.json(assignments);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get personal attendance records for the logged-in user
// @route   GET /api/me/attendances
// @access  Private (Security, Komandan Regu)
const getMyAttendances = async (req, res) => {
    const userId = req.user.id;
    try {
        const query = `
            SELECT a.*, p.name as projectName 
            FROM attendances a 
            JOIN projects p ON a.project_id = p.id
            WHERE a.user_id = ? 
            ORDER BY a.timestamp DESC
        `;
        const [attendances] = await db.query(query, [userId]);
        res.json(attendances);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get personal reports for the logged-in user
// @route   GET /api/me/reports
// @access  Private (Security, Komandan Regu)
const getMyReports = async (req, res) => {
    const userId = req.user.id;
    try {
        const query = `
            SELECT r.*, p.name as projectName 
            FROM reports r
            JOIN projects p ON r.project_id = p.id
            WHERE r.user_id = ? 
            ORDER BY r.created_at DESC
        `;
        const [reports] = await db.query(query, [userId]);
        res.json(reports);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get personal leave requests for the logged-in user
// @route   GET /api/me/leaves
// @access  Private (Security, Komandan Regu)
const getMyLeaveRequests = async (req, res) => {
    const userId = req.user.id;
    try {
        const [requests] = await db.query('SELECT * FROM cut_off WHERE user_id = ? ORDER BY created_at DESC', [userId]);
        const processedRequests = requests.map(req => {
            if (req.approved_by === 0) {
                return { ...req, status: 'Pending', rejected_reason: 'Menunggu persetujuan admin.' };
            }
            return req;
        });
        res.json(processedRequests);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = {
    getMyAssignments,
    getMyAttendances,
    getMyReports,
    getMyLeaveRequests
};
