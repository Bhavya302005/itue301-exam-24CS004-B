require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('./models/Doctor');
mongoose.connect(process.env.MONGO_URI).then(async () => {
  for (const doctor of [
    { name: 'Dr. Ananya Shah', specialization: 'General Medicine', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Rohan Mehta', specialization: 'Dermatology', consultationFee: 700, isAvailable: true },
    { name: 'Dr. Priya Patel', specialization: 'Cardiology', consultationFee: 1200, isAvailable: false }
  ]) await Doctor.updateOne({ name: doctor.name }, { $set: doctor }, { upsert: true, runValidators: true });
  console.log('Seeded three doctors'); await mongoose.disconnect();
}).catch(error => { console.error(error); process.exit(1); });
