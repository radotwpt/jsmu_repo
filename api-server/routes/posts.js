const express = require('express');
const router = express.Router();

const {
    createPost,
    updatePost,
    deletePost
} = require('../controllers/postController');

const { protect, authorize } = require('../middleware/authMiddleware');

// These routes are for direct manipulation of posts by admins.
// Getting posts is handled via the nested route under /projects.

router.route('/')
    .post(protect, authorize('Super Admin'), createPost);

router.route('/:id')
    .put(protect, authorize('Super Admin'), updatePost)
    .delete(protect, authorize('Super Admin'), deletePost);

module.exports = router;
