require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { randomBytes } = require('crypto');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

function day(offset) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
}

async function main() {
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI in .env');
  await mongoose.connect(process.env.MONGO_URI);
  try {
    const password = randomBytes(12).toString('base64url');
    const email = 'demo.patient@medislot.local';
    const patient = await User.findOneAndUpdate(
      { email },
      { $set: { name: 'Demo Patient', email, phone: '9111111111', password: await bcrypt.hash(password, 10), role: 'patient' } },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
    const ananya = await Doctor.findOne({ name: 'Dr. Ananya Shah' });
    const rohan = await Doctor.findOne({ name: 'Dr. Rohan Mehta' });
    if (!ananya || !rohan) throw new Error('Run npm run seed first to create doctors');

    const examples = [
      { appointmentNo: 'MSDEMO24CS00401', doctor: ananya, offset: 1, timeSlot: '10:00', visitType: 'in-person', status: 'booked' },
      { appointmentNo: 'MSDEMO24CS00402', doctor: rohan, offset: 0, timeSlot: '09:30', visitType: 'in-person', status: 'checked-in' },
      { appointmentNo: 'MSDEMO24CS00403', doctor: ananya, offset: 0, timeSlot: '11:00', visitType: 'video', status: 'in-consultation' },
      { appointmentNo: 'MSDEMO24CS00404', doctor: rohan, offset: -7, timeSlot: '10:30', visitType: 'in-person', status: 'completed' },
      { appointmentNo: 'MSDEMO24CS00405', doctor: ananya, offset: 2, timeSlot: '12:00', visitType: 'video', status: 'cancelled' }
    ];
    for (const item of examples) {
      const fee = item.visitType === 'video' ? Math.round(item.doctor.consultationFee * 0.8) : item.doctor.consultationFee;
      await Appointment.findOneAndUpdate(
        { appointmentNo: item.appointmentNo },
        { $set: { patientId: patient.id, doctorId: item.doctor.id, date: day(item.offset), timeSlot: item.timeSlot, visitType: item.visitType, status: item.status, fee } },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    }
    console.log(`Demo patient: ${email}`);
    console.log(`Demo password: ${password}`);
    console.log('Seeded five appointments: booked, checked-in, in-consultation, completed, cancelled');
  } finally {
    await mongoose.disconnect();
  }
}

main().catch(error => { console.error('Demo seed failed:', error.message); process.exitCode = 1; });
