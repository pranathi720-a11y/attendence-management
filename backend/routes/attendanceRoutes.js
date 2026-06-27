const express = require('express');
const router = express.Router();
const {
  markAttendance,
  getDailyAttendance,
  deleteAttendance,
  getDashboardStats,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

// All attendance routes are protected (require authentication)
router.use(protect);

// GET /api/attendance - retrieve student's attendance history
// POST /api/attendance - mark/update student's attendance for a date
// DELETE /api/attendance - delete student's attendance log for a date
router.route('/')
  .get(getDailyAttendance)
  .post(markAttendance)
  .delete(deleteAttendance);

// GET /api/attendance/stats - get dashboard stats for logged-in student
router.get('/stats', getDashboardStats);

module.exports = router;
