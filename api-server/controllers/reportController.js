const db = require('../config/db');

// @desc    Create a new report
// @route   POST /api/reports
// @access  Private (Security)
const createReport = async (req, res) => {
    const userId = req.user.id;
    const { project_id, post_id, condition, description } = req.body;

    if (!project_id || !condition || !description) {
        return res.status(400).json({ message: 'Project ID, condition, and description are required.' });
    }

    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: 'At least one photo attachment is required.' });
    }

    const connection = await db.getConnection(); // Get a connection from the pool for transaction

    try {
        await connection.beginTransaction();

        const newReport = {
            user_id: userId,
            project_id,
            post_id: post_id || null,
            condition, // 'Aman', 'Temuan', 'Insiden'
            description,
            status_sync: 'Terkirim',
            created_at: new Date(),
            updated_at: new Date(),
        };

        const [reportResult] = await connection.query('INSERT INTO reports SET ?', newReport);
        const reportId = reportResult.insertId;

        // Insert all attachments
        const attachmentPromises = req.files.map(file => {
            const newAttachment = {
                report_id: reportId,
                photo_path: file.path.replace(/\\/g, "/"),
                created_at: new Date(),
                updated_at: new Date(),
            };
            return connection.query('INSERT INTO report_attachments SET ?', newAttachment);
        });

        await Promise.all(attachmentPromises);

        await connection.commit(); // Commit the transaction
        
        res.status(201).json({
            message: 'Report created successfully',
            reportId: reportId
        });

    } catch (err) {
        await connection.rollback(); // Rollback on error
        console.error(err.message);
        res.status(500).send('Server Error');
    } finally {
        connection.release(); // Release the connection back to the pool
    }
};

// @desc    Get reports with filters
// @route   GET /api/reports
// @access  Private (Admin Proyek, Super Admin)
const getReports = async (req, res) => {
    // Base query
    let query = `
        SELECT 
            r.id, r.condition, r.description, r.status_sync, r.created_at,
            u.name as userName,
            p.name as projectName,
            po.name as postName,
            approver.name as approvedBy
        FROM reports r
        JOIN users u ON r.user_id = u.id
        JOIN projects p ON r.project_id = p.id
        LEFT JOIN posts po ON r.post_id = po.id
        LEFT JOIN users approver ON r.approved_by_user_id = approver.id
    `;
    
    const filters = [];
    const params = [];

    // Role-based access control for 'Admin Proyek'
    if (req.user.role === 'Admin Proyek') {
        const [assignments] = await db.query('SELECT project_id FROM project_assignments WHERE user_id = ?', [req.user.id]);
        const assignedProjectIds = assignments.map(a => a.project_id);

        if (assignedProjectIds.length === 0) {
            // If admin is not assigned to any project, return empty array
            return res.json([]);
        }

        // If 'projectId' is provided in query, check if it's one of the assigned projects
        if (req.query.projectId) {
            if (assignedProjectIds.includes(Number(req.query.projectId))) {
                filters.push('r.project_id = ?');
                params.push(req.query.projectId);
            } else {
                // If trying to access a project they are not assigned to, return forbidden
                return res.status(403).json({ message: 'You are not authorized to view reports for this project.' });
            }
        } else {
            // If no specific projectId is requested, show reports from all assigned projects
            filters.push(`r.project_id IN (${assignedProjectIds.join(',')})`);
        }
    } else if (req.user.role === 'Super Admin') {
        // Super Admin can filter by any project if they provide a projectId
        if (req.query.projectId) {
            filters.push('r.project_id = ?');
            params.push(req.query.projectId);
        }
    }

    // Existing filtering logic from jsmu_web.md
    if (req.query.creatorId) {
        filters.push('r.user_id = ?');
        params.push(req.query.creatorId);
    }
    if (req.query.condition) {
        filters.push('r.condition = ?');
        params.push(req.query.condition);
    }
    if (req.query.startDate && req.query.endDate) {
        filters.push('DATE(r.created_at) BETWEEN ? AND ?');
        params.push(req.query.startDate, req.query.endDate);
    }

    if (filters.length > 0) {
        query += ' WHERE ' + filters.join(' AND ');
    }

    query += ' ORDER BY r.created_at DESC';

    try {
        const [reports] = await db.query(query, params);
        res.json(reports);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get a single report by ID with its attachments
// @route   GET /api/reports/:id
// @access  Private (Admin Proyek, Super Admin, Komandan Regu)
const getReportById = async (req, res) => {
    try {
        const [reports] = await db.query('SELECT * FROM reports WHERE id = ?', [req.params.id]);
        if (reports.length === 0) {
            return res.status(404).json({ message: 'Report not found' });
        }

        const [attachments] = await db.query('SELECT * FROM report_attachments WHERE report_id = ?', [req.params.id]);

        const report = reports[0];
        report.attachments = attachments;

        res.json(report);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = {
    createReport,
    getReports,
    getReportById,
};
