const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const StudentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Please add a student ID'],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Please add student name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please add student email'],
      unique: true,
      trim: true,
      lowercase: true,
      // Simplified beginner-friendly email regex to accept modern TLDs and subdomains
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please add a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    department: {
      type: String,
      required: [true, 'Please specify the department'],
      trim: true,
    },
    year: {
      type: String,
      required: [true, 'Please specify the academic year (e.g. 1st Year, 2nd Year)'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving to database
StudentSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare student entered password with hashed password in database
StudentSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Student', StudentSchema);
