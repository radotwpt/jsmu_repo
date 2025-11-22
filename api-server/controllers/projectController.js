const db = require('../config/db');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private (Admin Proyek, Super Admin)
const getProjects = async (req, res) => {
  try {
    const [projects] = await db.query('SELECT * FROM projects ORDER BY created_at DESC');
    res.json(projects);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private (Admin Proyek, Super Admin)
const getProjectById = async (req, res) => {
  try {
    const [projects] = await db.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (projects.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(projects[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private (Super Admin)
const createProject = async (req, res) => {
  const { name, description, latitude, longitude, radius } = req.body;

  if (!name || !latitude || !longitude || !radius) {
    return res.status(400).json({ message: 'Please provide name, latitude, longitude, and radius' });
  }

  try {
    const newProject = {
      name,
      description,
      latitude,
      longitude,
      radius,
      created_at: new Date(),
      updated_at: new Date(),
    };

    const [result] = await db.query('INSERT INTO projects SET ?', newProject);
    
    res.status(201).json({
      message: 'Project created successfully',
      projectId: result.insertId,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private (Super Admin)
const updateProject = async (req, res) => {
  const { name, description, latitude, longitude, radius } = req.body;

  if (!name || !latitude || !longitude || !radius) {
    return res.status(400).json({ message: 'Please provide name, latitude, longitude, and radius' });
  }

  try {
    const [projects] = await db.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (projects.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const updatedProject = {
      name,
      description,
      latitude,
      longitude,
      radius,
      updated_at: new Date(),
    };

    await db.query('UPDATE projects SET ? WHERE id = ?', [updatedProject, req.params.id]);
    
    res.json({ message: 'Project updated successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private (Super Admin)
const deleteProject = async (req, res) => {
  try {
    const [projects] = await db.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (projects.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // The database is set to cascade deletes, so assignments etc. should be removed.
    await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);

    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
