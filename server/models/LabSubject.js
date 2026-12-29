const mongoose = require('mongoose');

const seniorTipSchema = new mongoose.Schema({
  author: { type: String, default: 'Senior Mentor' },
  year: { type: String, default: '3rd Year CSE' },
  text: { type: String, required: true },
  upvotes: { type: Number, default: 12 },
  createdAt: { type: Date, default: Date.now }
});

const softwareSchema = new mongoose.Schema({
  name: { type: String, required: true },
  version: { type: String, default: 'Latest Stable' },
  downloadUrl: { type: String, default: '' },
  instructions: { type: String, default: '' },
  isRequired: { type: Boolean, default: true }
});

const physicalItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  details: { type: String, default: '' },
  whereToBuy: { type: String, default: 'Campus Store / Online' },
  isRequired: { type: Boolean, default: true }
});

const conceptSchema = new mongoose.Schema({
  title: { type: String, required: true },
  summary: { type: String, required: true },
  vivaQuestions: [{ type: String }]
});

const labSubjectSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  department: { type: String, required: true },
  venue: { type: String, default: 'Academic Block' },
  facultyInCharge: { type: String, default: 'Department Faculty' },
  description: { type: String, default: '' },
  software: [softwareSchema],
  physicalItems: [physicalItemSchema],
  concepts: [conceptSchema],
  seniorTips: [seniorTipSchema]
}, { timestamps: true });

module.exports = mongoose.model('LabSubject', labSubjectSchema);
