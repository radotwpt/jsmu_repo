const db = require('../config/db');

// @desc    Assign a user to a project
// @route   POST /api/assignments
// @access  Private (Super Admin)
const assignUserToProject = async (req, res) => {
    const { user_id, project_id, reports_to_user_id } = req.body;

    if (!user_id || !project_id) {
        return res.status(400).json({ message: 'User ID and Project ID are required.' });
    }

    try {
        const newAssignment = {
            user_id,
            project_id,
            reports_to_user_id: reports_to_user_id || null, // Can be null if assigning a Danru
            created_at: new Date(),
            updated_at: new Date()
        };

        await db.query('INSERT INTO user_assignments SET ?', newAssignment);

        res.status(201).json({ message: 'User assigned to project successfully.' });

    } catch (err) {
        // Handle potential unique constraint violation (user already assigned to this project)
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'This user is already assigned to this project.' });
        }
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Remove a user's assignment from a project
// @route   DELETE /api/assignments/:id
// @access  Private (Super Admin)
const removeUserFromProject = async (req, res) => {
    try {
        const [assignments] = await db.query('SELECT id FROM user_assignments WHERE id = ?', [req.params.id]);
        if (assignments.length === 0) {
            return res.status(404).json({ message: 'Assignment not found.' });
        }

        await db.query('DELETE FROM user_assignments WHERE id = ?', [req.params.id]);

        res.json({ message: 'User assignment removed successfully.' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get all users assigned to a specific project
// @route   GET /api/projects/:projectId/users
// @access  Private (Super Admin, Admin Proyek)
const getProjectAssignments = async (req, res) => {
    try {
        const query = `
            SELECT 
                ua.id as assignment_id,
                u.id as user_id,
                u.nip,
                u.name,
                r.name as roleName,
                supervisor.name as reports_to_name
            FROM user_assignments ua
            JOIN users u ON ua.user_id = u.id
            JOIN roles r ON u.role_id = r.id
            LEFT JOIN users supervisor ON ua.reports_to_user_id = supervisor.id
            WHERE ua.project_id = ?
        `;

        const [assignments] = await db.query(query, [req.params.projectId]);
        res.json(assignments);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};


module.exports = {
    assignUserToProject,
    removeUserFromProject,
    getProjectAssignments
};
