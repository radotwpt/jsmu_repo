const db = require('../config/db');

// @desc    Request for a leave (Izin, Sakit, Cuti)
// @route   POST /api/leaves
// @access  Private (Security, Komandan Regu)
const requestLeave = async (req, res) => {
    const userId = req.user.id;
    const { type, description } = req.body;

    if (!type || !description) {
        return res.status(400).json({ message: 'Type and description are required.' });
    }

    try {
        // WORKAROUND for restrictive schema:
        // A new request is saved with 'Ditolak' status and a sentinel 'approved_by' ID (0).
        // This marks it as "pending" within the application logic.
        const newLeaveRequest = {
            user_id: userId,
            type, // 'Izin', 'Sakit', 'Cuti'
            description,
            status: 'Ditolak', // Placeholder status
            rejected_reason: 'Menunggu persetujuan admin.', // Placeholder reason
            approved_by: 0, // Sentinel value for "pending"
            approve_at: new Date(), // Placeholder timestamp
            created_at: new Date(),
            updated_at: new Date(),
        };

        const [result] = await db.query('INSERT INTO cut_off SET ?', newLeaveRequest);
        res.status(201).json({
            message: 'Leave request submitted successfully',
            leaveId: result.insertId
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get all leave requests (for admins)
// @route   GET /api/leaves
// @access  Private (Super Admin, Admin Proyek)
const getLeaveRequests = async (req, res) => {
    let query = `
        SELECT 
            c.id, c.type, c.description, c.status, c.created_at, c.rejected_reason,
            u.name as userName,
            approver.name as approverName,
            c.approved_by
        FROM cut_off c
        JOIN users u ON c.user_id = u.id
        LEFT JOIN users approver ON c.approved_by = approver.id
    `;
    
    // In the frontend, requests where approved_by is 0 can be considered 'Pending'.
    query += ' ORDER BY c.created_at DESC';

    try {
        const [requests] = await db.query(query);
        // Remap status for frontend clarity
        const processedRequests = requests.map(req => {
            if (req.approved_by === 0) {
                return { ...req, status: 'Pending' };
            }
            return req;
        });
        res.json(processedRequests);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get personal leave requests for the logged-in user
// @route   GET /api/leaves/my-requests
// @access  Private (Security, Komandan Regu)
const updateLeaveStatus = async (req, res) => {
    const { status, rejected_reason } = req.body;
    const adminId = req.user.id;

    if (!status || (status !== 'Disetujui' && status !== 'Ditolak')) {
        return res.status(400).json({ message: "Status must be 'Disetujui' or 'Ditolak'." });
    }
    if (status === 'Ditolak' && !rejected_reason) {
        return res.status(400).json({ message: 'Rejected reason is required for rejection.' });
    }

    try {
        const [requests] = await db.query('SELECT id, status, approved_by FROM cut_off WHERE id = ?', [req.params.id]);
        if (requests.length === 0) {
            return res.status(404).json({ message: 'Leave request not found.' });
        }
        // Check if the request is "pending" by looking for the sentinel value
        if (requests[0].approved_by !== 0) {
            return res.status(400).json({ message: `This request has already been '${requests[0].status}'.` });
        }

        const updateFields = {
            status,
            approved_by: adminId,
            approve_at: new Date(),
            updated_at: new Date(),
            rejected_reason: status === 'Ditolak' ? rejected_reason : '', // Must not be null
        };

        await db.query('UPDATE cut_off SET ? WHERE id = ?', [updateFields, req.params.id]);

        res.json({ message: 'Leave request status updated successfully.' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = {
    requestLeave,
    getLeaveRequests,
    updateLeaveStatus
};
