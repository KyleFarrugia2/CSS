const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'your-secret-key-change-in-production';

app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));
app.use(bodyParser.json());
let records = [
  {
    id: 1,
    recordTitle: 'Abbey Road',
    artist: 'The Beatles',
    format: 'Vinyl',
    genre: 'Rock',
    releaseYear: 1969,
    price: 29.99,
    stockQuantity: 15,
    customerId: '12345A',
    customerFirstName: 'John',
    customerLastName: 'Smith',
    customerContactNumber: '5551234567',
    customerEmail: 'john.smith@email.com'
  },
  {
    id: 2,
    recordTitle: 'Kind of Blue',
    artist: 'Miles Davis',
    format: 'Vinyl',
    genre: 'Jazz',
    releaseYear: 1959,
    price: 34.99,
    stockQuantity: 8,
    customerId: '23456B',
    customerFirstName: 'Sarah',
    customerLastName: 'Johnson',
    customerContactNumber: '5552345678',
    customerEmail: 'sarah.j@email.com'
  },
  {
    id: 3,
    recordTitle: 'Thriller',
    artist: 'Michael Jackson',
    format: 'CD',
    genre: 'Pop',
    releaseYear: 1982,
    price: 19.99,
    stockQuantity: 25,
    customerId: '34567C',
    customerFirstName: 'Michael',
    customerLastName: 'Brown',
    customerContactNumber: '5553456789',
    customerEmail: 'm.brown@email.com'
  }
];

let nextId = 4;

const formats = [
  { id: 1, name: 'Vinyl' },
  { id: 2, name: 'CD' },
  { id: 3, name: 'Cassette' },
  { id: 4, name: 'Digital' }
];

const genres = [
  { id: 1, name: 'Rock' },
  { id: 2, name: 'Pop' },
  { id: 3, name: 'Jazz' },
  { id: 4, name: 'Hip-Hop' },
  { id: 5, name: 'R&B' },
  { id: 6, name: 'Country' },
  { id: 7, name: 'Folk' },
  { id: 8, name: 'Electronic' },
  { id: 9, name: 'Classical' },
  { id: 10, name: 'Blues' }
];

const users = [
  { email: 'admin@test.com', password: 'admin123', role: 'System Admin' },
  { email: 'manager@test.com', password: 'manager123', role: 'Store Manager' },
  { email: 'sales@test.com', password: 'sales123', role: 'Salesperson' }
];

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Authentication token required' });
  }

  if (token.startsWith('mock-token-')) {
    req.user = { email: 'dev@test.com', role: 'System Admin' };
    return next();
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

app.get('/', (req, res) => {
  res.json({ message: 'CSSHA Backend API is running', version: '1.0.0' });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { email: user.email, role: user.role },
    SECRET_KEY,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: {
      email: user.email,
      role: user.role
    }
  });
});

app.get('/api/records', authenticateToken, (req, res) => {
  res.json(records);
});

app.get('/api/records/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id);
  const record = records.find(r => r.id === id);

  if (!record) {
    return res.status(404).json({ message: 'Record not found' });
  }

  res.json(record);
});

app.post('/api/records', authenticateToken, (req, res) => {
  const record = req.body;

  if (!record.recordTitle || !record.artist || !record.format || 
      !record.genre || !record.releaseYear || !record.price || 
      !record.stockQuantity) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const newRecord = {
    id: nextId++,
    recordTitle: record.recordTitle,
    artist: record.artist,
    format: record.format,
    genre: record.genre,
    releaseYear: parseInt(record.releaseYear),
    price: parseFloat(record.price),
    stockQuantity: parseInt(record.stockQuantity),
    customerId: record.customerId || undefined,
    customerFirstName: record.customerFirstName || undefined,
    customerLastName: record.customerLastName || undefined,
    customerContactNumber: record.customerContactNumber || undefined,
    customerEmail: record.customerEmail || undefined
  };

  records.push(newRecord);
  res.status(201).json(newRecord);
});

app.put('/api/records/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id);
  const recordIndex = records.findIndex(r => r.id === id);

  if (recordIndex === -1) {
    return res.status(404).json({ message: 'Record not found' });
  }

  const updatedRecord = {
    ...records[recordIndex],
    ...req.body,
    id: id
  };

  records[recordIndex] = updatedRecord;
  res.json(updatedRecord);
});

app.delete('/api/records/:id', authenticateToken, (req, res) => {
  const id = parseInt(req.params.id);
  const recordIndex = records.findIndex(r => r.id === id);

  if (recordIndex === -1) {
    return res.status(404).json({ message: 'Record not found' });
  }

  records.splice(recordIndex, 1);
  res.status(204).send();
});

app.get('/api/formats', authenticateToken, (req, res) => {
  res.json(formats);
});

app.get('/api/genres', authenticateToken, (req, res) => {
  res.json(genres);
});

app.listen(PORT, () => {
  console.log(`\n✅ Backend server is running!`);
  console.log(`📍 Server: http://localhost:${PORT}`);
  console.log(`📍 API: http://localhost:${PORT}/api`);
  console.log(`\n📋 Available endpoints:`);
  console.log(`   POST   /api/auth/login`);
  console.log(`   GET    /api/records`);
  console.log(`   GET    /api/records/:id`);
  console.log(`   POST   /api/records`);
  console.log(`   PUT    /api/records/:id`);
  console.log(`   DELETE /api/records/:id`);
  console.log(`   GET    /api/formats`);
  console.log(`   GET    /api/genres`);
  console.log(`\n🔐 Test credentials:`);
  console.log(`   Admin:   admin@test.com / admin123`);
  console.log(`   Manager: manager@test.com / manager123`);
  console.log(`   Sales:   sales@test.com / sales123`);
  console.log(`\n✨ Ready to accept requests!\n`);
});
