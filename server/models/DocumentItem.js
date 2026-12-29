const mongoose = require('mongoose');

const documentItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Academic', 'Hostel', 'Verification', 'Legal & Affidavits'], 
    default: 'Academic' 
  },
  deadline: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'in_progress', 'submitted', 'verified'], 
    default: 'pending' 
  },
  submissionLocation: { type: String, default: 'Main Admin Block Counter 1' },
  instructions: { type: String, default: '' },
  downloadTemplateUrl: { type: String, default: '' },
  copiesRequired: { type: Number, default: 1 },
  notes: { type: String, default: '' },
  isCustom: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('DocumentItem', documentItemSchema);
