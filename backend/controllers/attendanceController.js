const Attendance = require('../models/Attendance');

// Helper to normalize date to UTC midnight
const getNormalizedDate = (dateInput) => {
  const date = dateInput ? new Date(dateInput) : new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

// @desc    Self-mark or Update attendance for a date
// @route   POST /api/attendance
// @access  Private (Student)
exports.markAttendance = async (req, res, next) => {
  try {
    const { date, status } = req.body;

    if (!status || !['Present', 'Absent'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Please specify status as Present or Absent' });
    }

    const attendanceDate = getNormalizedDate(date);

    // Upsert attendance for the logged-in student
    const record = await Attendance.findOneAndUpdate(
      { studentId: req.user.id, date: attendanceDate },
      { status },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: `Attendance marked as '${status}' for ${attendanceDate.toISOString().split('T')[0]}`,
      data: record,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in student's personal attendance history
// @route   GET /api/attendance
// @access  Private (Student)
exports.getDailyAttendance = async (req, res, next) => {
  try {
    const records = await Attendance.find({ studentId: req.user.id }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      data: records.map((record) => ({
        _id: record._id,
        date: record.date.toISOString().split('T')[0],
        status: record.status,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete attendance record for a specific date
// @route   DELETE /api/attendance
// @access  Private (Student)
exports.deleteAttendance = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ success: false, message: 'Please specify the date parameter (YYYY-MM-DD)' });
    }

    const attendanceDate = getNormalizedDate(date);
    const result = await Attendance.findOneAndDelete({
      studentId: req.user.id,
      date: attendanceDate,
    });

    if (!result) {
      return res.status(404).json({ success: false, message: 'No attendance record found for this date' });
    }

    res.status(200).json({
      success: true,
      message: 'Attendance record deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics for the logged in student
// @route   GET /api/attendance/stats
// @access  Private (Student)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const studentId = req.user.id;

    // 1. Calculations
    const totalDays = await Attendance.countDocuments({ studentId });
    const presentDays = await Attendance.countDocuments({ studentId, status: 'Present' });
    const absentDays = await Attendance.countDocuments({ studentId, status: 'Absent' });

    // Attendance Rate
    const attendancePercentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : '0.0';

    // 2. Personal Trends: Last 7 days status mapping
    const trends = [];
    for (let i = 6; i >= 0; i--) {
      const d = getNormalizedDate();
      d.setDate(d.getDate() - i);
      
      const record = await Attendance.findOne({ studentId, date: d });
      let rate = 0; // 0 for Absent/Not Marked, 100 for Present
      if (record && record.status === 'Present') {
        rate = 100;
      }

      trends.push({
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        rate: rate,
        status: record ? record.status : 'Not Marked',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        totalStudents: 1, // Individual context
        totalDays,
        presentStudents: presentDays, // map to Present
        absentStudents: absentDays,   // map to Absent
        attendancePercentage,
        trends,
      },
    });
  } catch (error) {
    next(error);
  }
};
