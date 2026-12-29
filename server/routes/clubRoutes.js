const express = require('express');
const router = express.Router();
const Club = require('../models/Club');
const protect = require('../middleware/authMiddleware');

const defaultClubs = [
  {
    name: 'Google Developer Groups on Campus (GDG)',
    shortName: 'GDG',
    category: 'Technical',
    logoIcon: 'Code',
    description: 'Premier developer community focusing on Web, Cloud, AI, and Android development. Hosts DevFest and hackathons.',
    tagline: 'Bridging the gap between theory and industry engineering',
    timeCommitment: 'Moderate (4-6 hrs/wk)',
    tags: ['coding', 'web', 'ai', 'mobile', 'hackathons', 'cloud'],
    recruitingRoles: ['Frontend/Backend Dev', 'AI/ML Enthusiast', 'Design/UI Lead', 'Event Organizer'],
    benefits: ['Google Swag & Mentorship', 'Official Google Developer certification discounts', 'Hackathon teammate matching'],
    seniorContact: {
      name: 'Aditya Kashyap',
      role: 'GDG Campus Lead',
      year: '4th Year CSE',
      email: 'gdg.lead@vitstudent.ac.in',
      whatsapp: '+91 98451 22345',
      linkedin: 'https://linkedin.com/in/adityakashyap'
    },
    joinUrl: 'https://gdg.community.dev',
    meetingVenue: 'CS Academic Block SJT 411'
  },
  {
    name: 'Association for Computing Machinery (ACM)',
    shortName: 'ACM',
    category: 'Technical',
    logoIcon: 'Terminal',
    description: 'Oldest and largest student chapter known for rigorous competitive programming, algorithms, and cybersecurity CTFs.',
    tagline: 'Where passionate problem solvers write world-class algorithms',
    timeCommitment: 'Intense (8+ hrs/wk)',
    tags: ['coding', 'algorithms', 'cybersecurity', 'competitive-programming', 'research'],
    recruitingRoles: ['Competitive Programmer', 'Systems Engineer', 'Cryptographer', 'Editorial Lead'],
    benefits: ['ACM Digital Library Access', 'ICPC Regional mentorship by seniors', 'Exclusive campus mock tests'],
    seniorContact: {
      name: 'Rishabh Mehra',
      role: 'ACM Vice Chair',
      year: '3rd Year CSE',
      email: 'acm.chair@vitstudent.ac.in',
      whatsapp: '+91 97112 33490',
      linkedin: 'https://linkedin.com/in/rishabhmehra'
    },
    joinUrl: 'https://acm.org',
    meetingVenue: 'Technology Tower TT 202'
  },
  {
    name: 'SAE Formula Student Motorsports',
    shortName: 'SAE Racing',
    category: 'Motorsports',
    logoIcon: 'Zap',
    description: 'Design, build, and race single-seater Formula-style racecars and electric combustion prototypes at Formula Bharat.',
    tagline: 'Engineering adrenaline from CAD models to the race track',
    timeCommitment: 'Intense (8+ hrs/wk)',
    tags: ['motorsports', 'hardware', 'mechanical', 'ev', 'electronics', 'hands-on'],
    recruitingRoles: ['Chassis & Suspension Engineer', 'Battery Management (BMS) Dev', 'Aerodynamics Lead', 'Sponsorship & PR'],
    benefits: ['Hands-on lathe, CNC & telemetry experience', 'Direct recruitment into automotive OEMs', 'High-adrenaline team garage'],
    seniorContact: {
      name: 'Varun Reddy',
      role: 'Team Principal',
      year: '4th Year Mechanical',
      email: 'motorsports@vitstudent.ac.in',
      whatsapp: '+91 99001 44567',
      linkedin: 'https://linkedin.com/in/varunreddy'
    },
    joinUrl: 'https://saeindia.org',
    meetingVenue: 'Automotive Workshop Bay 4'
  },
  {
    name: 'Dramatics & Theater Society',
    shortName: 'Dramatics',
    category: 'Cultural',
    logoIcon: 'Sparkles',
    description: 'Award-winning stage play and street play (Nukkad Natak) society performing across national inter-collegiate fests (Riviera / Mood Indigo).',
    tagline: 'Telling stories that shake consciousness and ignite laughter',
    timeCommitment: 'Moderate (4-6 hrs/wk)',
    tags: ['acting', 'stage', 'drama', 'scriptwriting', 'public-speaking', 'cultural'],
    recruitingRoles: ['Stage Actor', 'Scriptwriter & Playwright', 'Sound & Light Technician', 'Backstage Producer'],
    benefits: ['National fest travel sponsorship', 'Overcoming stage fright & vocal projection mastery', 'Close-knit creative family'],
    seniorContact: {
      name: 'Kavya Singhania',
      role: 'Creative Director',
      year: '3rd Year B.Des',
      email: 'dramatics@vitstudent.ac.in',
      whatsapp: '+91 98123 77890',
      linkedin: 'https://linkedin.com/in/kavyasinghania'
    },
    joinUrl: '#',
    meetingVenue: 'Amphitheatre Central'
  },
  {
    name: 'University Dance Crew',
    shortName: 'Dance Crew',
    category: 'Cultural',
    logoIcon: 'Music',
    description: 'Dynamic dance troupe mastering Hip-Hop, Contemporary, Bollywood, and Classical Fusion routines.',
    tagline: 'Rhythm in our veins, precision in our steps',
    timeCommitment: 'Moderate (4-6 hrs/wk)',
    tags: ['dance', 'music', 'stage', 'fitness', 'cultural'],
    recruitingRoles: ['Choreographer', 'Dancer (Fresher & Advanced)', 'Costume & Stylist Lead', 'Video Editor'],
    benefits: ['Pro choreography workshops', 'Main stage performances at college fests', 'Physical fitness & stamina'],
    seniorContact: {
      name: 'Tarun Saxena',
      role: 'Lead Choreographer',
      year: '3rd Year ECE',
      email: 'dancecrew@vitstudent.ac.in',
      whatsapp: '+91 98860 11234',
      linkedin: 'https://linkedin.com/in/tarunsaxena'
    },
    joinUrl: '#',
    meetingVenue: 'Student Activity Centre (SAC) Dance Hall'
  },
  {
    name: 'Debating Society & Model UN (DebSoc)',
    shortName: 'DebSoc',
    category: 'Literary & Debating',
    logoIcon: 'Award',
    description: 'Parliamentary debating, public policy discussions, and National Model United Nations delegation training.',
    tagline: 'Articulate arguments, persuade minds, lead delegations',
    timeCommitment: 'Casual (2-3 hrs/wk)',
    tags: ['debating', 'public-speaking', 'mun', 'politics', 'literature', 'negotiation'],
    recruitingRoles: ['Debater / Speaker', 'MUN Delegate', 'Research Analyst', 'Logistics Coordinator'],
    benefits: ['Best Delegate awards coaching', 'Unbeatable analytical thinking & interview fluency', 'Global affairs discussions'],
    seniorContact: {
      name: 'Manish Iyer',
      role: 'President of Debates',
      year: '4th Year Law/Tech',
      email: 'debsoc@vitstudent.ac.in',
      whatsapp: '+91 97410 99887',
      linkedin: 'https://linkedin.com/in/manishiyer'
    },
    joinUrl: '#',
    meetingVenue: 'Library Conference Room 2'
  },
  {
    name: 'Rotaract Youth Club',
    shortName: 'Rotaract',
    category: 'Social & Management',
    logoIcon: 'Heart',
    description: 'Youth chapter of Rotary International organizing blood donation drives, educational outreach in rural schools, and mega campus fests.',
    tagline: 'Selfless service with powerful event management leadership',
    timeCommitment: 'Casual (2-3 hrs/wk)',
    tags: ['social-work', 'events', 'management', 'leadership', 'networking'],
    recruitingRoles: ['Community Outreach Lead', 'PR & Social Media Manager', 'Volunteer Lead', 'Finance Secretary'],
    benefits: ['Official Rotary International Service Certificate', 'Mega-event planning experience', 'Huge network of 400+ campus alumni'],
    seniorContact: {
      name: 'Simran Kaur',
      role: 'Youth Secretary',
      year: '3rd Year Management',
      email: 'rotaract@vitstudent.ac.in',
      whatsapp: '+91 99120 55432',
      linkedin: 'https://linkedin.com/in/simrankaur'
    },
    joinUrl: 'https://rotaract.org',
    meetingVenue: 'Admin Block Auditorium Foyer'
  },
  {
    name: 'Robotics & Automation Chapter',
    shortName: 'RoboVIT',
    category: 'Technical',
    logoIcon: 'Cpu',
    description: 'Robowars combat robots, autonomous line followers, drones, and IoT automation hardware builders.',
    tagline: 'Forging steel and silicon into autonomous intelligence',
    timeCommitment: 'Moderate (4-6 hrs/wk)',
    tags: ['hardware', 'robotics', 'electronics', 'iot', 'coding', 'hands-on'],
    recruitingRoles: ['Embedded C/Arduino Programmer', 'CAD/Solidworks Designer', 'Combat Bot Driver', 'Electronics Fabricator'],
    benefits: ['Access to 3D printers and laser cutters', 'Robowars national circuit trips', 'Sensor and PCB fabrication skills'],
    seniorContact: {
      name: 'Devraj Patel',
      role: 'Tech Lead',
      year: '3rd Year Mechanical/Robotics',
      email: 'robovit@vitstudent.ac.in',
      whatsapp: '+91 98450 66778',
      linkedin: 'https://linkedin.com/in/devrajpatel'
    },
    joinUrl: '#',
    meetingVenue: 'Robotics Lab MB 210'
  }
];

async function seedClubsIfEmpty() {
  const count = await Club.countDocuments();
  if (count === 0) {
    await Club.insertMany(defaultClubs);
  }
}

// GET /api/clubs - all clubs with optional category & search filter
router.get('/', protect, async (req, res) => {
  try {
    await seedClubsIfEmpty();
    const { category, search } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const clubs = await Club.find(query).sort({ name: 1 });
    res.json(clubs);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve clubs', error: err.message });
  }
});

// POST /api/clubs/match - calculate ranked matching
router.post('/match', protect, async (req, res) => {
  try {
    await seedClubsIfEmpty();
    const { interest, commitment, rolePreference, primaryGoal } = req.body;
    // interest: e.g. 'coding', 'motorsports', 'cultural', 'public-speaking', 'robotics'
    // commitment: e.g. 'Casual', 'Moderate', 'Intense'
    // rolePreference: e.g. 'Developer', 'Performer', 'Hardware', 'Manager'
    // primaryGoal: e.g. 'Hackathons', 'Creative', 'Racecar', 'Confidence', 'Leadership'

    const allClubs = await Club.find();

    const scoredClubs = allClubs.map(club => {
      let score = 50; // base score

      // 1. Tag matching
      const clubTags = club.tags || [];
      if (interest) {
        if (clubTags.includes(interest.toLowerCase())) score += 25;
        if (interest === 'coding' && club.category === 'Technical') score += 20;
        if (interest === 'cultural' && club.category === 'Cultural') score += 20;
        if (interest === 'motorsports' && club.category === 'Motorsports') score += 25;
        if (interest === 'public-speaking' && (club.category === 'Literary & Debating' || clubTags.includes('public-speaking'))) score += 25;
        if (interest === 'social' && club.category === 'Social & Management') score += 25;
      }

      // 2. Commitment alignment
      if (commitment) {
        if (club.timeCommitment.toLowerCase().includes(commitment.toLowerCase())) {
          score += 15;
        }
      }

      // 3. Role preference matching
      if (rolePreference) {
        const matchesRole = club.recruitingRoles.some(r => 
          r.toLowerCase().includes(rolePreference.toLowerCase())
        );
        if (matchesRole) score += 15;
      }

      // 4. Primary goal alignment
      if (primaryGoal) {
        const goalStr = primaryGoal.toLowerCase();
        if (goalStr.includes('hackathon') && (club.shortName === 'GDG' || club.shortName === 'ACM')) score += 15;
        if (goalStr.includes('race') && club.shortName === 'SAE Racing') score += 20;
        if (goalStr.includes('confidence') && (club.shortName === 'Dramatics' || club.shortName === 'DebSoc')) score += 20;
        if (goalStr.includes('network') && club.shortName === 'Rotaract') score += 15;
      }

      // Clamp match percentage between 68% and 98%
      const matchPercentage = Math.min(99, Math.max(68, score));

      return {
        ...club.toObject(),
        matchPercentage
      };
    });

    // Sort descending by match percentage
    scoredClubs.sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.json({
      matches: scoredClubs.slice(0, 5),
      allClubsCount: allClubs.length
    });
  } catch (err) {
    res.status(500).json({ message: 'Error calculating club matches', error: err.message });
  }
});

module.exports = router;
