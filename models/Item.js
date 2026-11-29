const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true }, // Electronics, ID/Cards, Books, Accessories, Other
  type: { type: String, enum: ['Lost', 'Found'], required: true },
  description: { type: String, required: true },
  location: { type: String, required: true }, // e.g., Library, Cafeteria, Block A
  date: { type: Date, required: true },
  imageUrl: { type: String, default: 'https://via.placeholder.com/300x200?text=No+Image' },
  status: { type: String, enum: ['Open', 'Claimed', 'Resolved'], default: 'Open' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Item', itemSchema);