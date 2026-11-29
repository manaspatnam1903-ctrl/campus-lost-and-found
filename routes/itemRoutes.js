const express = require('express');
const Item = require('../models/Item');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET all items (with Search, Filter, and Custom Feature: Date Sorting)
router.get('/', async (req, res) => {
  try {
    const { search, category, location, type, sort } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (category && category !== 'All') query.category = category;
    if (location && location !== 'All') query.location = { $regex: location, $options: 'i' };
    if (type && type !== 'All') query.type = type;

    // Custom Feature: Date Sorting ('oldest' vs default 'newest')
    const sortOrder = sort === 'oldest' ? { date: 1 } : { date: -1 };

    const items = await Item.find(query).populate('reportedBy', 'name email').sort(sortOrder);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST report a new item (Protected)
router.post('/', protect, async (req, res) => {
  try {
    const { title, category, type, description, location, date, imageUrl } = req.body;
    if (!title || !category || !type || !description || !location || !date) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }

    const newItem = await Item.create({
      title,
      category,
      type,
      description,
      location,
      date,
      imageUrl: imageUrl || undefined,
      reportedBy: req.user.id
    });

    res.status(201).json(newItem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET logged-in user's items
router.get('/my-items', protect, async (req, res) => {
  try {
    const items = await Item.find({ reportedBy: req.user.id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH update item status (Protected)
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.reportedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    item.status = req.body.status || item.status;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE an item (Protected)
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.reportedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await item.deleteOne();
    res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;