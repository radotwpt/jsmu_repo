const db = require('../config/db');
const bcrypt = require('bcryptjs');

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Super Admin)
const getUsers = async (req, res) => {
  try {
    const query = `
      SELECT u.id, u.nip, u.name, u.email, u.contact, r.name as roleName 
      FROM users u
      JOIN roles r ON u.role_id = r.id
      ORDER BY u.created_at DESC
    `;
    const [users] = await db.query(query);
    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Private (Super Admin)
const getUserById = async (req, res) => {
  try {
    const query = `
      SELECT u.id, u.nip, u.name, u.email, u.contact, r.name as roleName 
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `;
    const [users] = await db.query(query, [req.params.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(users[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Create a new user (Karyawan)
// @route   POST /api/users
// @access  Private (Super Admin)
const createUser = async (req, res) => {
  const { nip, password, name, email, contact, role_id } = req.body;

  if (!nip || !password || !name || !role_id) {
    return res.status(400).json({ message: 'Please provide nip, password, name, and role_id' });
  }

  try {
    // Check if user already exists
    const [existingUsers] = await db.query('SELECT id FROM users WHERE nip = ? OR email = ?', [nip, email]);
    if (existingUsers.length > 0) {
        return res.status(409).json({ message: 'User with this NIP or Email already exists.' });
    }
      
    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      nip,
      password: hashedPassword,
      name,
      email,
      contact,
      role_id,
      created_at: new Date(),
      updated_at: new Date(),
    };

    const [result] = await db.query('INSERT INTO users SET ?', newUser);
    
    res.status(201).json({
      message: 'User created successfully',
      userId: result.insertId,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Update a user
// @route   PUT /api/users/:id
// @access  Private (Super Admin)
const updateUser = async (req, res) => {
  const { name, email, contact, role_id } = req.body;

  // For now, password changes will be a separate endpoint if needed
  if (!name || !role_id) {
    return res.status(400).json({ message: 'Please provide name and role_id' });
  }

  try {
    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updatedUser = {
      name,
      email,
      contact,
      role_id,
      updated_at: new Date(),
    };

    await db.query('UPDATE users SET ? WHERE id = ?', [updatedUser, req.params.id]);
    
    res.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private (Super Admin)
const deleteUser = async (req, res) => {
  try {
    const [users] = await db.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
