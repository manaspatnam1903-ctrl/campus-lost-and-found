require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Item = require('./models/Item');

const seedDatabase = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  await Item.deleteMany({});

  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await User.create({
    name: 'Campus Admin',
    email: 'admin@saiuniversity.edu.in',
    password: hashedPassword,
    role: 'admin'
  });

  const student = await User.create({
    name: 'Arjun Kumar',
    email: 'arjun@saiuniversity.edu.in',
    password: hashedPassword,
    role: 'student'
  });

  const sampleItems = [
    { title: 'Dell Laptop Charger', category: 'Electronics', type: 'Found', description: '65W USB-C black charger left near plug point.', location: 'AB2 Library', date: new Date('2026-11-20'), reportedBy: student._id },
    { title: 'Sai University ID Card', category: 'ID/Cards', type: 'Found', description: 'Student ID card belonging to B.Tech 2nd year.', location: 'Cafeteria', date: new Date('2026-11-21'), reportedBy: admin._id },
    { title: 'Blue Milton Water Bottle', category: 'Other', type: 'Lost', description: '1 litre stainless steel bottle with a sticker.', location: 'AB2-202', date: new Date('2026-11-22'), reportedBy: student._id },
    { title: 'Casio Scientific Calculator', category: 'Electronics', type: 'Lost', description: 'fx-991EX model, name written on back.', location: 'Moot Court', date: new Date('2026-11-23'), reportedBy: student._id },
    { title: 'Black Leather Wallet', category: 'Accessories', type: 'Found', description: 'Contains metro card and some cash.', location: 'Main Gate', date: new Date('2026-11-24'), reportedBy: admin._id },
    { title: 'Data Structures Textbook', category: 'Books', type: 'Lost', description: 'Cormen Algorithms book with yellow sticky notes.', location: 'mess', date: new Date('2026-11-25'), reportedBy: student._id },
    { title: 'Boat Airdopes Case', category: 'Electronics', type: 'Found', description: 'White charging case only, found under bench.', location: 'Sports Ground', date: new Date('2026-11-25'), reportedBy: admin._id },
    { title: 'Silver Wrist Watch', category: 'Accessories', type: 'Lost', description: 'Titan analog watch with metal strap.', location: 'AB2 Washroom', date: new Date('2026-11-26'), reportedBy: student._id },
    { title: 'Bunch of Hostel Keys', category: 'Other', type: 'Found', description: '3 keys with a red keychain.', location: 'College Reception', date: new Date('2026-11-27'), reportedBy: admin._id },
    { title: 'Spectacles in Hard Case', category: 'Accessories', type: 'Found', description: 'Black frame glasses inside a grey box.', location: 'AB1 Computer Lab', date: new Date('2026-11-28'), reportedBy: student._id }
  ];

  await Item.insertMany(sampleItems);
  console.log('Database seeded with 2 users and 10 items!');
  process.exit();
};

seedDatabase();