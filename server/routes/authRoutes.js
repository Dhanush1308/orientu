const express = require('express');
const router = express.Router();
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const sendOtpEmail = require('../utils/sendEmail');

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// POST /api/auth/request-otp
router.post('/request-otp', async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const cleanEmail = email.trim().toLowerCase();
    const isVitEmail = cleanEmail.endsWith('@vitstudent.ac.in') || cleanEmail.endsWith('@vitsudent.ac.in');
    if (!isVitEmail) {
      return res.status(400).json({ message: 'Access denied: Please use your official university email (@vitstudent.ac.in)' });
    }

    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      user = new User({ email: email.toLowerCase(), name: name || '' });
    } else if (name) {
      user.name = name;
    }
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    console.log(`[OrientU] OTP for ${email}: ${otp}`);

    if (process.env.EMAIL_ENABLED === 'true') {
      await sendOtpEmail(email, otp);
      return res.json({ message: 'OTP sent to your email' });
    }

    // Dev mode: no email service configured yet, so the OTP is returned
    // directly and printed to the server console so you are never blocked.
    return res.json({ message: 'OTP generated (dev mode)', devOtp: otp });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.otp || user.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    if (user.otpExpiry < new Date()) {
      return res.status(400).json({ message: 'OTP expired, request a new one' });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    const token = generateToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        year: user.year,
        branch: user.branch,
        rollNo: user.rollNo,
        hostelBlock: user.hostelBlock,
        roomNo: user.roomNo
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

const protect = require('../middleware/authMiddleware');

// GET /api/auth/profile - fetch student profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-otp -otpExpiry');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve profile', error: err.message });
  }
});

// PUT /api/auth/profile - update student profile and custom fields
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { name, year, branch, rollNo, hostelBlock, roomNo, phone, bio, customFields } = req.body;

    if (name !== undefined) user.name = name;
    if (year !== undefined) user.year = year;
    if (branch !== undefined) user.branch = branch;
    if (rollNo !== undefined) user.rollNo = rollNo;
    if (hostelBlock !== undefined) user.hostelBlock = hostelBlock;
    if (roomNo !== undefined) user.roomNo = roomNo;
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (customFields !== undefined) user.customFields = customFields;

    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile', error: err.message });
  }
});

module.exports = router;