const express = require('express');
const router = express.Router();
const DocumentItem = require('../models/DocumentItem');
const protect = require('../middleware/authMiddleware');

const defaultFresherDocuments = [
  {
    title: 'Anti-Ragging Undertaking (Student & Parent)',
    category: 'Legal & Affidavits',
    daysFromNow: 3,
    status: 'pending',
    submissionLocation: 'Admin Block Room 104 / Online Portal',
    instructions: 'Fill online affidavit at www.antiragging.in, download reference number PDF, get parent signature.',
    downloadTemplateUrl: 'https://antiragging.in',
    copiesRequired: 2,
    notes: 'Required for ID card generation'
  },
  {
    title: '12th Standard Original Marksheet & Pass Certificate',
    category: 'Academic',
    daysFromNow: 5,
    status: 'in_progress',
    submissionLocation: 'Auditorium Verification Counter 3',
    instructions: 'Submit original for physical verification with 2 self-attested photocopies. Original returned after seal.',
    downloadTemplateUrl: '',
    copiesRequired: 2,
    notes: 'Keep 5 photocopies in your hostel room for future use'
  },
  {
    title: 'Transfer Certificate (TC) & Migration Certificate',
    category: 'Academic',
    daysFromNow: 6,
    status: 'pending',
    submissionLocation: 'Admissions Office Counter 2',
    instructions: 'Original certificate issued by last attended school/junior college must be surrendered permanently.',
    downloadTemplateUrl: '',
    copiesRequired: 1,
    notes: 'Mandatory for university enrollment registration'
  },
  {
    title: 'Provisional Seat Allotment Letter & Rank Scorecard',
    category: 'Verification',
    daysFromNow: 2,
    status: 'submitted',
    submissionLocation: 'Main Gate Verification Desk / Admin Counter 1',
    instructions: 'Print color copy of official allotment letter downloaded from student admission portal.',
    downloadTemplateUrl: '',
    copiesRequired: 2,
    notes: 'Needed for hostel warden check-in'
  },
  {
    title: 'Hostel Undertaking & Room Allocation Slip',
    category: 'Hostel',
    daysFromNow: 1,
    status: 'verified',
    submissionLocation: 'Hostel Block Chief Warden Office',
    instructions: 'Rules acknowledgment signed by student & local guardian. Hand over to block supervisor.',
    downloadTemplateUrl: '',
    copiesRequired: 1,
    notes: 'Completed during check-in day'
  },
  {
    title: 'Student Medical Fitness & Blood Group Certificate',
    category: 'Verification',
    daysFromNow: 4,
    status: 'pending',
    submissionLocation: 'Campus Health Centre / Clinic',
    instructions: 'Signed by registered medical practitioner (MBBS) with medical council registration stamp.',
    downloadTemplateUrl: '',
    copiesRequired: 1,
    notes: 'Required by campus emergency medical services'
  },
  {
    title: 'Government Identity (Aadhaar / Passport) Photocopy',
    category: 'Legal & Affidavits',
    daysFromNow: 7,
    status: 'submitted',
    submissionLocation: 'Admin Block Room 102',
    instructions: 'Clear photocopy of government photo ID with current permanent address.',
    downloadTemplateUrl: '',
    copiesRequired: 2,
    notes: 'Self-attest with signature and current date'
  },
  {
    title: 'Passport Size Photographs (Recent, White Background)',
    category: 'Verification',
    daysFromNow: 2,
    status: 'in_progress',
    submissionLocation: 'ID Card Photo Desk, Library Ground Floor',
    instructions: 'Standard 35mm x 45mm formal color photographs. Write name and application number on reverse.',
    downloadTemplateUrl: '',
    copiesRequired: 6,
    notes: 'Hand over 2 to department, 2 to hostel, 2 to library'
  }
];

// Helper: seed default fresher docs for a user if empty
async function seedUserDocumentsIfEmpty(userId) {
  const count = await DocumentItem.countDocuments({ userId });
  if (count === 0) {
    const docs = defaultFresherDocuments.map(doc => {
      const deadlineDate = new Date();
      deadlineDate.setDate(deadlineDate.getDate() + doc.daysFromNow);
      return {
        userId,
        title: doc.title,
        category: doc.category,
        deadline: deadlineDate,
        status: doc.status,
        submissionLocation: doc.submissionLocation,
        instructions: doc.instructions,
        downloadTemplateUrl: doc.downloadTemplateUrl,
        copiesRequired: doc.copiesRequired,
        notes: doc.notes,
        isCustom: false
      };
    });
    await DocumentItem.insertMany(docs);
  }
}

// GET /api/documents - fetch documents for authenticated student
router.get('/', protect, async (req, res) => {
  try {
    await seedUserDocumentsIfEmpty(req.user.id);
    const docs = await DocumentItem.find({ userId: req.user.id }).sort({ deadline: 1 });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve documents', error: err.message });
  }
});

// POST /api/documents - add a custom document
router.post('/', protect, async (req, res) => {
  try {
    const { title, category, deadline, submissionLocation, instructions, notes } = req.body;
    if (!title || !deadline) {
      return res.status(400).json({ message: 'Document title and deadline are required' });
    }

    const newDoc = await DocumentItem.create({
      userId: req.user.id,
      title: title.trim(),
      category: category || 'Academic',
      deadline: new Date(deadline),
      submissionLocation: submissionLocation || 'Admin Block',
      instructions: instructions || '',
      notes: notes || '',
      status: 'pending',
      isCustom: true
    });

    res.status(201).json(newDoc);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create document', error: err.message });
  }
});

// PUT /api/documents/:id - update status or details
router.put('/:id', protect, async (req, res) => {
  try {
    const doc = await DocumentItem.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const { status, notes, submissionLocation, deadline } = req.body;
    if (status) doc.status = status;
    if (notes !== undefined) doc.notes = notes;
    if (submissionLocation) doc.submissionLocation = submissionLocation;
    if (deadline) doc.deadline = new Date(deadline);

    await doc.save();
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update document', error: err.message });
  }
});

// DELETE /api/documents/:id - delete document
router.delete('/:id', protect, async (req, res) => {
  try {
    const doc = await DocumentItem.findOne({ _id: req.params.id, userId: req.user.id });
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    await doc.deleteOne();
    res.json({ message: 'Document removed' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete document', error: err.message });
  }
});

module.exports = router;
