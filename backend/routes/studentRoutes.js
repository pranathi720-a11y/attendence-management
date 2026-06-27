const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  deleteProfile,
  getClassmates,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');

// All student routes are protected (require authentication)
router.use(protect);

// GET /api/students/profile - Get profile details
// PUT /api/students/profile - Update profile details
// DELETE /api/students/profile - Delete account
router.route('/profile')
  .get(getProfile)
  .put(updateProfile)
  .delete(deleteProfile);

// GET /api/students/directory - Get classmates list
router.get('/directory', getClassmates);

module.exports = router;
