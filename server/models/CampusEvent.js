const mongoose = require('mongoose');

const campusEventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  organizer: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Orientation', 'Technical', 'Cultural', 'Sports', 'Workshop'], 
    default: 'Orientation' 
  },
  date: { type: Date, required: true },
  timeString: { type: String, required: true },
  venue: { type: String, required: true },
  venueLocationId: { type: String, default: 'admin' }, // Maps to locations.js in Navigator
  description: { type: String, required: true },
  highlights: [{ type: String }],
  isFeatured: { type: Boolean, default: false },
  registeredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('CampusEvent', campusEventSchema);
