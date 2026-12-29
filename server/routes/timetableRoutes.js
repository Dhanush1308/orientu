const express = require('express');
const router = express.Router();
const TimetableEntry = require('../models/TimetableEntry');
const protect = require('../middleware/authMiddleware');

// GET /api/timetable - my entries
router.get('/', protect, async (req, res) => {
  const entries = await TimetableEntry.find({ userId: req.user.id }).sort({ startTime: 1 });
  res.json(entries);
});

// POST /api/timetable - add an entry
router.post('/', protect, async (req, res) => {
  const { day, startTime, endTime, subject, type } = req.body;
  if (!day || !startTime || !endTime || !subject) {
    return res.status(400).json({ message: 'Day, times, and subject are required' });
  }
  const entry = await TimetableEntry.create({
    userId: req.user.id,
    day,
    startTime,
    endTime,
    subject,
    type: type || 'Lecture'
  });
  res.status(201).json(entry);
});

// DELETE /api/timetable/:id
router.delete('/:id', protect, async (req, res) => {
  const entry = await TimetableEntry.findOne({ _id: req.params.id, userId: req.user.id });
  if (!entry) return res.status(404).json({ message: 'Entry not found' });
  await entry.deleteOne();
  res.json({ message: 'Deleted' });
});

module.exports = router;