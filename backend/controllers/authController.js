const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res, next) => {
  try {
    const { studentId, name, email, password, department, year } = req.body;

    // Check if studentId or email already exists
    const idExists = await Student.findOne({ studentId });
    if (idExists) {
      return res.status(400).json({ success: false, message: 'A student with this ID is already registered' });
    }

    const emailExists = await Student.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ success: false, message: 'A student with this email is already registered' });
    }

    // Create student
    const student = await Student.create({
      studentId,
      name,
      email,
      password,
      department,
      year,
    });

    res.status(201).json({
      success: true,
      token: generateToken(student._id),
      user: {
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

// @desc    Authenticate student & get token (Login)
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password inputs
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    // Check for student
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await student.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      token: generateToken(student._id),
      user: {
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

// @desc    Get logged in student profile
// @route   GET /api/auth/me
// @access  Private (Student)
exports.getMe = async (req, res, next) => {
  try {
    const student = await Student.findById(req.user.id);
    res.status(200).json({
      success: true,
      user: {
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

// @desc    Logout student
// @route   POST /api/auth/logout
// @access  Private (Student)
exports.logoutUser = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};
