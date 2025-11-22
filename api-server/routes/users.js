const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/authMiddleware');

// All user management routes are protected and restricted to Super Admins
router.route('/')
  .get(protect, authorize('Super Admin'), getUsers)
  .post(protect, authorize('Super Admin'), createUser);

router.route('/:id')
  .get(protect, authorize('Super Admin'), getUserById)
  .put(protect, authorize('Super Admin'), updateUser)
  .delete(protect, authorize('Super Admin'), deleteUser);

module.exports = router;
