const mongoose = require('mongoose');

const clubSchema = new mongoose.Schema({
  name: { type: String, required: true },
  shortName: { type: String, required: true, unique: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Technical', 'Cultural', 'Motorsports', 'Literary & Debating', 'Social & Management'] 
  },
  logoIcon: { type: String, default: 'Users' },
  description: { type: String, required: true },
  tagline: { type: String, default: '' },
  timeCommitment: { 
    type: String, 
    enum: ['Casual (2-3 hrs/wk)', 'Moderate (4-6 hrs/wk)', 'Intense (8+ hrs/wk)'], 
    default: 'Moderate (4-6 hrs/wk)' 
  },
  tags: [{ type: String }],
  recruitingRoles: [{ type: String }],
  benefits: [{ type: String }],
  seniorContact: {
    name: { type: String, default: 'Student Lead' },
    role: { type: String, default: 'Club President' },
    year: { type: String, default: '3rd Year' },
    email: { type: String, default: 'club@vitstudent.ac.in' },
    whatsapp: { type: String, default: '+91 98765 43210' },
    linkedin: { type: String, default: '' }
  },
  joinUrl: { type: String, default: '#' },
  meetingVenue: { type: String, default: 'Tech Park Hall' }
}, { timestamps: true });

module.exports = mongoose.model('Club', clubSchema);
