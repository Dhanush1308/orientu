const express = require('express');
const router = express.Router();
const Query = require('../models/Query');
const protect = require('../middleware/authMiddleware');

// GET /api/queries - list all, newest first
router.get('/', async (req, res) => {
  const queries = await Query.find().sort({ createdAt: -1 });
  res.json(queries);
});

// POST /api/queries - create a query (protected)
router.post('/', protect, async (req, res) => {
  const { title, description, tag } = req.body;
  if (!title || !description) {
    return res.status(400).json({ message: 'Title and description are required' });
  }
  const query = await Query.create({
    title,
    description,
    tag: tag || 'general',
    authorId: req.user.id,
    authorName: req.user.name || req.user.email
  });
  res.status(201).json(query);
});

// POST /api/queries/:id/replies - add a reply (protected)
router.post('/:id/replies', protect, async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ message: 'Reply text is required' });

  const query = await Query.findById(req.params.id);
  if (!query) return res.status(404).json({ message: 'Query not found' });

  query.replies.push({
    authorId: req.user.id,
    authorName: req.user.name || req.user.email,
    text
  });
  await query.save();
  res.status(201).json(query);
});

// PATCH /api/queries/:id/resolve - mark resolved (protected)
router.patch('/:id/resolve', protect, async (req, res) => {
  const query = await Query.findById(req.params.id);
  if (!query) return res.status(404).json({ message: 'Query not found' });
  query.status = 'resolved';
  await query.save();
  res.json(query);
});

module.exports = router;