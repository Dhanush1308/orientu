const express = require('express');
const router = express.Router();
const TimetableEntry = require('../models/TimetableEntry');
const Query = require('../models/Query');
const protect = require('../middleware/authMiddleware');

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// GET /api/dashboard - summary for the logged-in user
router.get('/', protect, async (req, res) => {
  const today = dayNames[new Date().getDay()];

  const todaysClasses = await TimetableEntry.find({
    userId: req.user.id,
    day: today
  }).sort({ startTime: 1 });

  const openQueryCount = await Query.countDocuments({
    authorId: req.user.id,
    status: 'open'
  });

  const recentQueries = await Query.find().sort({ createdAt: -1 }).limit(3);

  res.json({ today, todaysClasses, openQueryCount, recentQueries });
});

module.exports = router;