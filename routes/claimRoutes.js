const express = require('express');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// POST submit a claim
router.post('/', protect, async (req, res) => {
  try {
    const { itemId, proofDescription } = req.body;
    if (!itemId || !proofDescription) {
      return res.status(400).json({ message: 'Item ID and proof description are required' });
    }

    const claim = await Claim.create({
      itemId,
      claimantId: req.user.id,
      proofDescription
    });

    res.status(201).json(claim);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET logged-in user's claims
router.get('/my-claims', protect, async (req, res) => {
  try {
    const claims = await Claim.find({ claimantId: req.user.id })
      .populate('itemId', 'title type status location')
      .sort({ createdAt: -1 });
    res.json(claims);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all claims (Admin only)
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('itemId', 'title type status')
      .populate('claimantId', 'name email')
      .sort({ createdAt: -1 });
    res.json(claims);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH approve or reject a claim (Admin or Item Owner)
router.patch('/:id', protect, async (req, res) => {
  try {
    const { status } = req.body; // 'Approved' or 'Rejected'
    const claim = await Claim.findById(req.params.id).populate('itemId');
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    if (req.user.role !== 'admin' && claim.itemId.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to review this claim' });
    }

    claim.status = status;
    await claim.save();

    if (status === 'Approved') {
      await Item.findByIdAndUpdate(claim.itemId._id, { status: 'Claimed' });
    }

    res.json(claim);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;