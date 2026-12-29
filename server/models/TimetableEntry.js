const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  day: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  subject: { type: String, required: true },
  type: { type: String, enum: ['Lecture', 'Lab', 'Tutorial'], default: 'Lecture' }
}, { timestamps: true });

module.exports = mongoose.model('TimetableEntry', timetableSchema);