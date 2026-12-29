const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  year: { type: String, default: '1st Year' },
  branch: { type: String, default: 'Computer Science & Engineering' },
  rollNo: { type: String, default: '23MIS0431' },
  hostelBlock: { type: String, default: 'Block D' },
  roomNo: { type: String, default: '412' },
  phone: { type: String, default: '' },
  bio: { type: String, default: '' },
  customFields: [{
    key: { type: String, required: true },
    value: { type: String, required: true }
  }],
  otp: { type: String },
  otpExpiry: { type: Date },
  isVerified: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);