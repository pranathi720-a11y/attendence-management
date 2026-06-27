const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Student = require('./models/Student');
const Attendance = require('./models/Attendance');

// Load environment variables relative to this script
dotenv.config({ path: path.join(__dirname, '.env') });

const seedData = async () => {
  try {
    // Connect to database
    console.log('Connecting to database:', process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('DB Connected. Cleaning collections...');

    // Clear existing data
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    console.log('Collections cleared.');

    // 1. Create Students
    console.log('Seeding student profiles (hashing credentials)...');
    
    const alice = await Student.create({
      studentId: 'CS202601',
      name: 'Alice J. Smith',
      email: 'alice@college.edu',
      password: 'password123', // Automatically hashed by Student model pre-save hook
      department: 'Computer Science',
      year: '3rd Year',
    });

    const bob = await Student.create({
      studentId: 'ME202602',
      name: 'Bob Miller',
      email: 'bob@college.edu',
      password: 'password123',
      department: 'Mechanical Engineering',
      year: '2nd Year',
    });

    const charlie = await Student.create({
      studentId: 'EC202603',
      name: 'Charlie Davis',
      email: 'charlie@college.edu',
      password: 'password123',
      department: 'Electronics',
      year: '4th Year',
    });

    console.log('Students seeded successfully!');

    // Helper to get dates relative to today
    const getPastDate = (daysAgo) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      d.setHours(0, 0, 0, 0);
      return d;
    };

    // 2. Seed Attendance records for the past 5 days
    console.log('Seeding historical attendance logs...');

    // Alice: Present 4 days, Absent 1 day (80% rate)
    await Attendance.create([
      { studentId: alice._id, date: getPastDate(0), status: 'Present' },
      { studentId: alice._id, date: getPastDate(1), status: 'Present' },
      { studentId: alice._id, date: getPastDate(2), status: 'Absent' },
      { studentId: alice._id, date: getPastDate(3), status: 'Present' },
      { studentId: alice._id, date: getPastDate(4), status: 'Present' },
    ]);

    // Bob: Present 3 days, Absent 2 days (60% rate)
    await Attendance.create([
      { studentId: bob._id, date: getPastDate(0), status: 'Absent' },
      { studentId: bob._id, date: getPastDate(1), status: 'Present' },
      { studentId: bob._id, date: getPastDate(2), status: 'Present' },
      { studentId: bob._id, date: getPastDate(3), status: 'Absent' },
      { studentId: bob._id, date: getPastDate(4), status: 'Present' },
    ]);

    // Charlie: Present 5 days (100% rate)
    await Attendance.create([
      { studentId: charlie._id, date: getPastDate(0), status: 'Present' },
      { studentId: charlie._id, date: getPastDate(1), status: 'Present' },
      { studentId: charlie._id, date: getPastDate(2), status: 'Present' },
      { studentId: charlie._id, date: getPastDate(3), status: 'Present' },
      { studentId: charlie._id, date: getPastDate(4), status: 'Present' },
    ]);

    console.log('Attendance history seeded successfully!');
    console.log('\n=============================================');
    console.log('SEEDING COMPLETE! USE THE FOLLOWING LOGINS:');
    console.log('---------------------------------------------');
    console.log(`1. Student Name: ${alice.name}`);
    console.log(`   Email:        ${alice.email}`);
    console.log(`   Password:     password123`);
    console.log(`   Expected Stats: 80% Attendance Rate`);
    console.log('---------------------------------------------');
    console.log(`2. Student Name: ${bob.name}`);
    console.log(`   Email:        ${bob.email}`);
    console.log(`   Password:     password123`);
    console.log(`   Expected Stats: 60% Attendance Rate`);
    console.log('---------------------------------------------');
    console.log(`3. Student Name: ${charlie.name}`);
    console.log(`   Email:        ${charlie.email}`);
    console.log(`   Password:     password123`);
    console.log(`   Expected Stats: 100% Attendance Rate`);
    console.log('=============================================');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedData();
