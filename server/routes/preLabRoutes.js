const express = require('express');
const router = express.Router();
const LabSubject = require('../models/LabSubject');
const protect = require('../middleware/authMiddleware');

const defaultLabs = [
  {
    code: 'CSE1001',
    name: 'Problem Solving & Programming (Python / C)',
    department: 'School of Computer Science & Engineering',
    venue: 'CS Academic Block - SJT Lab 312',
    facultyInCharge: 'Prof. Ananya Sharma',
    description: 'Fundamental hands-on coding lab covering control flow, data structures, and algorithmic logic.',
    software: [
      {
        name: 'Visual Studio Code',
        version: '1.92+',
        downloadUrl: 'https://code.visualstudio.com/',
        instructions: 'Install Python and C/C++ extensions from Microsoft. Configure Code Runner for 1-click execution.',
        isRequired: true
      },
      {
        name: 'Python Runtime & GCC MinGW',
        version: 'Python 3.11+, GCC 13.2',
        downloadUrl: 'https://www.python.org/downloads/',
        instructions: 'Crucial: Tick "Add Python to PATH" during installation. Verify with `python --version` in terminal.',
        isRequired: true
      },
      {
        name: 'Git & GitHub Desktop',
        version: '2.40+',
        downloadUrl: 'https://desktop.github.com/',
        instructions: 'Used for backing up your weekly lab exercises and submitting assignments to faculty portals.',
        isRequired: false
      }
    ],
    physicalItems: [
      {
        name: 'Dedicated 64GB USB Flash Drive',
        details: 'For taking code files from lab PCs without losing unsaved changes during network reboots.',
        whereToBuy: 'Campus Book Store / Tech mart',
        isRequired: true
      },
      {
        name: 'Lab Observation Notebook (120 pgs)',
        details: 'Hardbound ruled notebook for algorithm dry runs and flowcharts checked before typing code.',
        whereToBuy: 'All campus stationery shops',
        isRequired: true
      }
    ],
    concepts: [
      {
        title: 'Time & Space Complexity Basics',
        summary: 'Faculty will test why an O(n) solution is preferred over nested loops in testcase evaluations.',
        vivaQuestions: [
          'What is the difference between compiler and interpreter?',
          'How does memory allocation differ between stack and heap?',
          'What happens during a recursion stack overflow?'
        ]
      },
      {
        title: 'Pointers and Memory References',
        summary: 'Understanding pass-by-value vs pass-by-reference in C/Python object memory references.',
        vivaQuestions: [
          'Can pointers point to null memory addresses?',
          'What is a segmentation fault?'
        ]
      }
    ],
    seniorTips: [
      {
        author: 'Rohan Verma',
        year: '3rd Year CSE',
        text: 'Always write your logic on paper first. Faculty marks 40% on algorithm flowcharts before allowing you to compile on the lab PC!',
        upvotes: 48
      },
      {
        author: 'Priya Sundaram',
        year: '4th Year CSE',
        text: 'Lab machines are wiped every midnight! Always push code to GitHub or email it to your university inbox before leaving.',
        upvotes: 62
      }
    ]
  },
  {
    code: 'EEE1001',
    name: 'Basic Electrical & Electronics Engineering Lab',
    department: 'School of Electrical Engineering',
    venue: 'Mechanical & Electrical Block - MB 108',
    facultyInCharge: 'Dr. K. Ramanathan',
    description: 'Practical exploration of AC/DC circuits, RLC resonance, diode rectifiers, and breadboard prototyping.',
    software: [
      {
        name: 'NI Multisim / LTSpice XVII',
        version: 'LTspice 17.1',
        downloadUrl: 'https://www.analog.com/en/resources/design-tools-and-calculators/ltspice-simulator.html',
        instructions: 'Simulate transient analysis and frequency response curves prior to physical circuit wiring.',
        isRequired: true
      },
      {
        name: 'Virtual Breadboard Simulator',
        version: 'Web / App',
        downloadUrl: 'https://www.tinkercad.com/circuits',
        instructions: 'Test digital logic gates and LED polarity online if you have prep doubts before class.',
        isRequired: false
      }
    ],
    physicalItems: [
      {
        name: 'White Laboratory Coat / Apron (Cotton)',
        details: 'Mandatory standard cotton lab coat with embroidered name tag. Entry barred without it.',
        whereToBuy: 'Campus Tailors / Central Store near Gate 2',
        isRequired: true
      },
      {
        name: 'Breadboard & Jumper Wire Component Kit',
        details: '830-point breadboard, resistors (100Ω to 10kΩ), silicon diodes (1N4007), and wire cutters.',
        whereToBuy: 'Campus Electronics Counter or Online Kit',
        isRequired: true
      },
      {
        name: 'Scientific Calculator (Casio fx-991EX / CW)',
        details: 'Essential for calculating complex impedances, polar-rectangular vector conversions.',
        whereToBuy: 'Campus Stationery',
        isRequired: true
      }
    ],
    concepts: [
      {
        title: "Kirchhoff's Laws & Superposition Theorem",
        summary: 'Pre-calculate loop currents and nodal voltages theoretically before connecting DC bench supply.',
        vivaQuestions: [
          'State Kirchhoff’s Current Law (KCL) and its conservation principle.',
          'Why must an ammeter always be connected in series while a voltmeter in parallel?',
          'What is the internal resistance of an ideal voltmeter?'
        ]
      },
      {
        title: 'Full-Wave Bridge Rectifier & Ripple Factor',
        summary: 'Study AC to DC conversion, PIV (Peak Inverse Voltage), and capacitor smoothing filters.',
        vivaQuestions: [
          'What is the ripple factor of a full wave rectifier with filter?',
          'What is the PIV rating required for diodes in a bridge rectifier?'
        ]
      }
    ],
    seniorTips: [
      {
        author: 'Arjun Nair',
        year: '3rd Year EEE',
        text: 'Never turn ON the bench power supply switch without faculty verifying your breadboard wiring first — short circuits will lose you observation marks!',
        upvotes: 75
      },
      {
        author: 'Sneha Patel',
        year: '2nd Year ECE',
        text: 'Bring your own wire stripper. The shared lab tools are often blunt, saving you 20 minutes during practicals.',
        upvotes: 39
      }
    ]
  },
  {
    code: 'PHY1001',
    name: 'Engineering Physics Laboratory',
    department: 'Department of Physics',
    venue: 'Science Block - SB 204',
    facultyInCharge: 'Dr. Meenakshi Iyer',
    description: 'Optics, laser diffraction, torsional pendulum, and semiconductor bandgap measurement experiments.',
    software: [
      {
        name: 'OriginLab / MS Excel for Linear Regression',
        version: 'Excel 365 or Origin 2024',
        downloadUrl: 'https://office.com',
        instructions: 'Used to plot least-squares linear fits for Planck’s constant and diffraction fringe widths.',
        isRequired: true
      }
    ],
    physicalItems: [
      {
        name: 'White Lab Coat',
        details: 'Clean, full-sleeve laboratory coat.',
        whereToBuy: 'Central Store',
        isRequired: true
      },
      {
        name: 'Dark Room Laser Safety Goggles',
        details: 'Provided in lab, but keep spectacles clean for optical grating viewing.',
        whereToBuy: 'Provided by Lab',
        isRequired: false
      },
      {
        name: 'Graph Sheets (Millimeter Grid, 20 sheets)',
        details: 'Accurate scale millimeter graph sheets for optical fringe pattern calculations.',
        whereToBuy: 'Stationery shop',
        isRequired: true
      }
    ],
    concepts: [
      {
        title: "Laser Diffraction & Grating Equation",
        summary: 'Calculate wavelength of He-Ne laser using d * sin(θ) = n * λ.',
        vivaQuestions: [
          'What is the difference between interference and diffraction?',
          'Why is monochromatic laser light required for diffraction experiments?',
          'What happens when the grating slit width is decreased?'
        ]
      }
    ],
    seniorTips: [
      {
        author: 'Karthik Raja',
        year: '3rd Year Mechanical',
        text: 'In the spectrometer experiment, leveling the prism table takes the most time. Practice optical leveling tricks with your lab partner early.',
        upvotes: 51
      }
    ]
  },
  {
    code: 'CHY1001',
    name: 'Engineering Chemistry Laboratory',
    department: 'Department of Chemistry',
    venue: 'Science Block - SB 102',
    facultyInCharge: 'Dr. S. Balasubramanian',
    description: 'Volumetric titration, water hardness estimation, pH metric titration, and conductometry.',
    software: [],
    physicalItems: [
      {
        name: '100% Cotton Lab Coat (Below Knee Length)',
        details: 'Required for protection against acid/base spills. Synthetic materials strictly forbidden.',
        whereToBuy: 'Campus Tailor / Central Store',
        isRequired: true
      },
      {
        name: 'Safety Eyewear / Splash Goggles',
        details: 'Clear UV-blocking splash proof goggles for titration bench.',
        whereToBuy: 'Campus Book Store',
        isRequired: true
      },
      {
        name: 'Pipette Bulb & Hand Towel',
        details: 'Mouth suction of acid solutions is strictly prohibited. Keep a personal rubber bulb.',
        whereToBuy: 'Lab Store',
        isRequired: true
      }
    ],
    concepts: [
      {
        title: 'EDTA Complexometric Hardness of Water',
        summary: 'Standardization of EDTA using standard zinc solution with Eriochrome Black-T indicator at pH 10.',
        vivaQuestions: [
          'Why is ammonia buffer (pH 10) added during EDTA titration?',
          'What is temporary vs permanent water hardness?',
          'Explain the wine-red to steel-blue color transition at the endpoint.'
        ]
      }
    ],
    seniorTips: [
      {
        author: 'Divya Krishnan',
        year: '4th Year Biotech',
        text: 'Always rinse the burette with the titrant solution before filling! Contaminated water droplets will cause concordant value errors.',
        upvotes: 68
      }
    ]
  }
];

// Helper to seed if empty
async function seedLabsIfEmpty() {
  const count = await LabSubject.countDocuments();
  if (count === 0) {
    await LabSubject.insertMany(defaultLabs);
  }
}

// GET /api/prelab - list all lab subjects
router.get('/', protect, async (req, res) => {
  try {
    await seedLabsIfEmpty();
    const labs = await LabSubject.find().sort({ code: 1 });
    res.json(labs);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch lab subjects', error: err.message });
  }
});

// GET /api/prelab/:id - single lab subject
router.get('/:id', protect, async (req, res) => {
  try {
    const lab = await LabSubject.findById(req.params.id);
    if (!lab) return res.status(404).json({ message: 'Lab subject not found' });
    res.json(lab);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving lab details', error: err.message });
  }
});

// POST /api/prelab/:id/tips - add a senior tip
router.post('/:id/tips', protect, async (req, res) => {
  try {
    const { text, author, year } = req.body;
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: 'Tip text is required' });
    }
    const lab = await LabSubject.findById(req.params.id);
    if (!lab) return res.status(404).json({ message: 'Lab subject not found' });

    const newTip = {
      author: author || req.user.name || 'Senior Mentor',
      year: year || '3rd Year Student',
      text: text.trim(),
      upvotes: 1
    };

    lab.seniorTips.unshift(newTip);
    await lab.save();
    res.status(201).json(lab);
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit tip', error: err.message });
  }
});

module.exports = router;
