// Demo Authentication Service for ToolVerse
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3002;
const JWT_SECRET = 'demo-secret-key';

// Demo users database
const users = [
  {
    id: '1',
    email: 'demo@toolverse.com',
    password: 'demo123',
    name: 'Demo User',
    role: 'admin'
  },
  {
    id: '2', 
    email: 'user@toolverse.com',
    password: 'user123',
    name: 'Test User',
    role: 'user'
  }
];

app.use(cors());
app.use(express.json());

// Login endpoint
app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET);
  
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    token
  });
});

// Register endpoint
app.post('/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'User already exists' });
  }
  
  const newUser = {
    id: String(users.length + 1),
    email,
    password,
    name: name || 'New User',
    role: 'user'
  };
  
  users.push(newUser);
  
  const token = jwt.sign({ userId: newUser.id, email: newUser.email }, JWT_SECRET);
  
  res.json({
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role
    },
    token
  });
});

// Verify token endpoint
app.get('/auth/verify', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users.find(u => u.id === decoded.userId);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

app.listen(PORT, () => {
  console.log(`Demo Auth Service running on http://localhost:${PORT}`);
});

module.exports = app;