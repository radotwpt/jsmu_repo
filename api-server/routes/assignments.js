const express = require('express');
const router = express.Router();

const { 
    assignUserToProject,
    removeUserFromProject 
} = require('../controllers/assignmentController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Route for creating a new assignment
router.route('/')
    .post(protect, authorize('Super Admin'), assignUserToProject);

// Route for deleting an assignment by its specific ID
router.route('/:id')
    .delete(protect, authorize('Super Admin'), removeUserFromProject);

module.exports = router;
