const mongoose = require('mongoose');

const replySchema = new mongoose.Schema({
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  authorName: String,
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const querySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  tag: { type: String, default: 'general' },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: { type: String, required: true },
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
  replies: [replySchema]
}, { timestamps: true });

module.exports = mongoose.model('Query', querySchema);