const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (data) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} - ${data.appointmentNo} | Dr. ${data.doctorName} | ${data.date} ${data.timeSlot}`);
    await delay(2000); // simulated SMS
    console.log(`[REMINDER] done ${new Date().toISOString()} - ${data.appointmentNo}`);
  } catch (err) {
    console.error('[REMINDER] failed:', err.message); // never crashes the server
  }
});