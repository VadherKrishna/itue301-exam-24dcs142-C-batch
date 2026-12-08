require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Shah', specialization: 'Dermatology', consultationFee: 400, isAvailable: true },
    { name: 'Dr. Patel', specialization: 'Orthopedics', consultationFee: 700, isAvailable: false }
  ]);
  await User.deleteOne({ email: 'doctor@medislot.com' });
  await User.create({
    name: 'Doctor Admin', email: 'doctor@medislot.com',
    password: await bcrypt.hash('doctor123', 10),
    phone: '9999999999', role: 'doctor'
  });
  console.log('Seeded: 3 doctors + doctor login (doctor@medislot.com / doctor123)');
  process.exit(0);
})();