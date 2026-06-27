const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

// @desc    Get logged in student profile
// @route   GET /api/students/profile
// @access  Private (Student)
exports.getProfile = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user.id).select('-password');
    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile details
// @route   PUT /api/students/profile
// @access  Private (Student)
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email, department, year, studentId, password } = req.body;

    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found' });
    }

    // Check for unique studentId and email conflicts if they are changing
    if (studentId && studentId !== student.studentId) {
      const conflict = await Student.findOne({ studentId });
      if (conflict) {
        return res.status(400).json({ success: false, message: 'Student ID already registered' });
      }
    }

    if (email && email !== student.email) {
      const conflict = await Student.findOne({ email });
      if (conflict) {
        return res.status(400).json({ success: false, message: 'Student Email already registered' });
      }
    }

    // Update profile fields
    student.name = name || student.name;
    student.email = email || student.email;
    student.department = department || student.department;
    student.year = year || student.year;
    student.studentId = studentId || student.studentId;

    if (password) {
      student.password = password; // Hashing is handled by the pre('save') hook
    }

    await student.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        department: student.department,
        year: student.year,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student profile account
// @route   DELETE /api/students/profile
// @access  Private (Student)
exports.deleteProfile = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Cascade delete attendance history logs
    await Attendance.deleteMany({ studentId: student._id });

    // Delete student profile document
    await student.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Your account and attendance history have been successfully deleted',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all classmates/students directory
// @route   GET /api/students/directory
// @access  Private (Student)
exports.getClassmates = async (req, res, next) => {
  try {
    const directory = await Student.find()
      .select('studentId name email department year')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: directory.length,
      data: directory,
    });
  } catch (error) {
    next(error);
  }
};
