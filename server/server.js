require('dotenv').config();
const connect = require('./config/db');
const app = require('./app');
require('./listeners/reminderListener');
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) { console.error('Set MONGO_URI and JWT_SECRET in .env'); process.exit(1); }
connect().then(() => app.listen(process.env.PORT || 5000, () => console.log(`MediSlot API listening on ${process.env.PORT || 5000}`))).catch(error => { console.error('MongoDB connection failed:', error.message); process.exit(1); });
