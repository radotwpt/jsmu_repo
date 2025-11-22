const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// @desc    Login user and get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { nip, password } = req.body;

  if (!nip || !password) {
    return res.status(400).json({ message: 'Please provide NIP and password' });
  }

  try {
    // Find the user by NIP and also get their role name
    const query = `
      SELECT u.*, r.name as roleName 
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.nip = ?
    `;
    const [users] = await db.query(query, [nip]);

    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = users[0];

    // Compare the provided password with the hashed password in the database
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Create a JWT payload
    const payload = {
      user: {
        id: user.id,
        nip: user.nip,
        name: user.name,
        role: user.roleName
      },
    };

    // Sign the token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          message: 'Login successful',
          token,
          user: payload.user
        });
      }
    );

  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).send('Server error');
  }
};

module.exports = {
  login,
};
