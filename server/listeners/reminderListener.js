const events = require('../events/appointmentEvents');
events.on('appointment-booked', ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} ${appointmentNo} ${doctorName} ${date} ${timeSlot}`);
    setTimeout(() => {
      try { console.log(`[REMINDER] done ${new Date().toISOString()} ${appointmentNo}`); }
      catch (error) { console.error('[REMINDER] error', error); }
    }, 2000);
  } catch (error) { console.error('[REMINDER] error', error); }
});
