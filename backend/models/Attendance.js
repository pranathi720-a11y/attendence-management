const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    date: {
      type: Date,
      required: [true, 'Please specify the date'],
    },
    status: {
      type: String,
      enum: ['Present', 'Absent'],
      required: [true, 'Please specify the status (Present/Absent)'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure a student only has one attendance record per day
AttendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
