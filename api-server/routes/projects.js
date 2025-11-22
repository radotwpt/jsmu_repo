const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');

const { getProjectAssignments } = require('../controllers/assignmentController');
const { getPostsForProject } = require('../controllers/postController');

const { protect, authorize } = require('../middleware/authMiddleware');

// According to jsmu_web.md:
// Super Admin has full access.
// Admin Proyek can manage assigned projects, which implies they need to be able to see projects and their assignments.

router.route('/')
  .get(protect, authorize('Super Admin', 'Admin Proyek'), getProjects)
  .post(protect, authorize('Super Admin'), createProject);

// Get all users assigned to a specific project
router.route('/:projectId/users')
  .get(protect, authorize('Super Admin', 'Admin Proyek'), getProjectAssignments);

// Get all posts for a specific project
router.route('/:projectId/posts')
  .get(protect, getPostsForProject); // Accessible to all authenticated users for report dropdowns

router.route('/:id')
  .get(protect, authorize('Super Admin', 'Admin Proyek'), getProjectById)
  .put(protect, authorize('Super Admin'), updateProject)
  .delete(protect, authorize('Super Admin'), deleteProject);

module.exports = router;
