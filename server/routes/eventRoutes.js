const express = require('express');
const router = express.Router();
const CampusEvent = require('../models/CampusEvent');
const protect = require('../middleware/authMiddleware');

const defaultEvents = [
  {
    title: 'Fresher Induction & Vice-Chancellor Address',
    organizer: 'Office of Student Welfare (OSW)',
    category: 'Orientation',
    daysFromNow: 0,
    timeString: '10:00 AM - 12:30 PM',
    venue: 'Main Auditorium (Ground Floor)',
    venueLocationId: 'admin',
    description: 'Welcome ceremonial address, briefing on academic curriculum, credits, and campus discipline standards.',
    highlights: ['Keynote address by Dean', 'Curriculum outline handbook handout', 'ID card distribution guidelines'],
    isFeatured: true
  },
  {
    title: 'Tech Clubs Expo & Live Hardware Demos',
    organizer: 'Student Technical Chapters Consortium',
    category: 'Technical',
    daysFromNow: 0,
    timeString: '04:30 PM - 07:00 PM',
    venue: 'CS Academic Block Lawn & Atrium',
    venueLocationId: 'cs-block',
    description: 'Interactive pavilions with 20+ student clubs showcasing combat robots, AI chatbots, Formula racecars, and web apps.',
    highlights: ['Drive a real combat robot', 'Live code demo booths', 'Fresher core-committee recruitment forms'],
    isFeatured: true
  },
  {
    title: 'Campus Sunset Walk & Heritage Tour',
    organizer: 'Senior Mentor Cell',
    category: 'Orientation',
    daysFromNow: 0,
    timeString: '07:30 PM - 08:45 PM',
    venue: 'Main Gate Fountain Square',
    venueLocationId: 'gate',
    description: 'Guided evening walking tour showing secret campus shortcuts, quiet library study pods, best cafeteria spots, and night canteens.',
    highlights: ['Guided by 3rd year mentors', 'Q&A on faculty selection & hostel life', 'Free ice cream at food court'],
    isFeatured: false
  },
  {
    title: 'CodeChef Fresher Competitive Programming 101',
    organizer: 'CodeChef Campus Chapter',
    category: 'Workshop',
    daysFromNow: 1,
    timeString: '05:00 PM - 06:45 PM',
    venue: 'CS Block Lab 312',
    venueLocationId: 'cs-block',
    description: 'Hands-on beginner workshop: how to set up Fast I/O in C++, solve your first 3 CodeChef division problems, and avoid Time Limit Exceeded (TLE).',
    highlights: ['Starter code template provided', 'Practice contest on HackerRank', 'Certificates for top 10 freshers'],
    isFeatured: false
  },
  {
    title: 'Acoustic Jam & Open Mic Icebreaker Night',
    organizer: 'Music Club & Dramatics Society',
    category: 'Cultural',
    daysFromNow: 2,
    timeString: '06:30 PM - 09:00 PM',
    venue: 'Central Amphitheatre',
    venueLocationId: 'food-court',
    description: 'Chill outdoor acoustic performances, stand-up comedy, and open stage for any fresher who wants to sing or share poetry.',
    highlights: ['Open stage registrations on spot', 'Acoustic guitars & cajon provided', 'Fairy lights & campfire vibe'],
    isFeatured: true
  },
  {
    title: 'HackVIT 2026: 36-Hour Fresher Hackathon',
    organizer: 'GDG & ACM Student Chapters',
    category: 'Technical',
    daysFromNow: 4,
    timeString: 'Saturday 09:00 AM onwards',
    venue: 'Technology Tower TT Auditorium',
    venueLocationId: 'cs-block',
    description: 'Flagship first-year hackathon! Build web, mobile, or hardware prototypes with senior mentors on standby to guide you.',
    highlights: ['₹50,000 Cash Prize Pool', 'Free pizza, RedBull & Midnight Maggi', 'Fast-track club recruitment for finalists'],
    isFeatured: true
  },
  {
    title: 'Hostel Premier League (HPL) Cricket & Badminton Trials',
    organizer: 'Hostel Sports Committee',
    category: 'Sports',
    daysFromNow: 5,
    timeString: 'Sunday 07:30 AM - 11:30 AM',
    venue: 'Sports Complex Grounds',
    venueLocationId: 'mech-block',
    description: 'Selection trials for inter-block cricket, badminton, and football tournaments. Represent your hostel block!',
    highlights: ['Matches on turf pitches', 'Jerseys provided for selected squad', 'Open to all hostel residents'],
    isFeatured: false
  }
];

async function seedEventsIfEmpty() {
  const count = await CampusEvent.countDocuments();
  if (count === 0) {
    const events = defaultEvents.map(e => {
      const eventDate = new Date();
      eventDate.setDate(eventDate.getDate() + e.daysFromNow);
      return {
        ...e,
        date: eventDate,
        registeredUsers: []
      };
    });
    await CampusEvent.insertMany(events);
  }
}

// GET /api/events - feed of events with user reminder indicator
router.get('/', protect, async (req, res) => {
  try {
    await seedEventsIfEmpty();
    const { category, filter } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (filter === 'reminders') {
      query.registeredUsers = req.user.id;
    }

    const events = await CampusEvent.find(query).sort({ date: 1 });

    const formattedEvents = events.map(evt => ({
      ...evt.toObject(),
      hasReminder: evt.registeredUsers.some(uid => uid.toString() === req.user.id)
    }));

    res.json(formattedEvents);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve events', error: err.message });
  }
});

// POST /api/events/:id/reminder - toggle reminder saved
router.post('/:id/reminder', protect, async (req, res) => {
  try {
    const event = await CampusEvent.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const userIndex = event.registeredUsers.findIndex(uid => uid.toString() === req.user.id);
    let hasReminder = false;

    if (userIndex > -1) {
      event.registeredUsers.splice(userIndex, 1);
      hasReminder = false;
    } else {
      event.registeredUsers.push(req.user.id);
      hasReminder = true;
    }

    await event.save();
    res.json({
      message: hasReminder ? 'Reminder saved for this event!' : 'Reminder removed',
      hasReminder,
      eventId: event._id
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle reminder', error: err.message });
  }
});

module.exports = router;
