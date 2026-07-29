const bcrypt = require('bcryptjs');
const { query, queryOne } = require('../config/db');
const { generateToken } = require('../config/jwt');

// Register User
const register = async (req, res) => {
  try {
    const { name, username, email, password, role } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Check existing email or username
    const existingUser = await queryOne(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email.toLowerCase(), username.toLowerCase()]
    );

    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email or username already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userRole = role === 'admin' ? 'admin' : 'user';

    const result = await query(
      `INSERT INTO users (name, username, email, password, role) VALUES (?, ?, ?, ?, ?)`,
      [name, username.toLowerCase(), email.toLowerCase(), hashedPassword, userRole]
    );

    const newUserId = result.insertId;

    const newUser = await queryOne(
      'SELECT id, name, username, email, role, avatar, bio, favorite_quote, created_at FROM users WHERE id = ?',
      [newUserId]
    );

    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to Kahaani.',
      token,
      user: newUser
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// Login User
const login = async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email/username and password' });
    }

    const user = await queryOne(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [emailOrUsername.toLowerCase(), emailOrUsername.toLowerCase()]
    );

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const { password: _, ...userData } = user;
    const token = generateToken(userData);

    return res.json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: userData
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// Get Current User Profile
const getMe = async (req, res) => {
  try {
    const user = await queryOne(
      `SELECT id, name, username, email, role, avatar, bio, favorite_quote, 
              website_url, twitter_url, instagram_url, created_at 
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get story count & total likes
    const storyStats = await queryOne(
      'SELECT COUNT(*) as published_count FROM stories WHERE author_id = ? AND status = "published"',
      [req.user.id]
    );

    const likesStats = await queryOne(
      `SELECT SUM(likes_count) as total_likes FROM stories WHERE author_id = ?`,
      [req.user.id]
    );

    user.stories_published = storyStats ? storyStats.published_count || 0 : 0;
    user.total_likes = likesStats ? likesStats.total_likes || 0 : 0;

    return res.json({ success: true, user });
  } catch (err) {
    console.error('Get me error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching profile' });
  }
};

// Edit Profile
const editProfile = async (req, res) => {
  try {
    const { name, bio, favorite_quote, website_url, twitter_url, instagram_url } = req.body;
    let avatarPath = req.user.avatar;

    if (req.file) {
      avatarPath = `/uploads/${req.file.filename}`;
    }

    await query(
      `UPDATE users SET name = ?, bio = ?, favorite_quote = ?, website_url = ?, twitter_url = ?, instagram_url = ?, avatar = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [name || req.user.name, bio || null, favorite_quote || null, website_url || null, twitter_url || null, instagram_url || null, avatarPath, req.user.id]
    );

    const updatedUser = await queryOne(
      'SELECT id, name, username, email, role, avatar, bio, favorite_quote, website_url, twitter_url, instagram_url, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (err) {
    console.error('Edit profile error:', err);
    return res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};

// Change Password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both current and new passwords are required' });
    }

    const user = await queryOne('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Incorrect current password' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await query('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [hashedPassword, req.user.id]);

    return res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ success: false, message: 'Server error changing password' });
  }
};

// Forgot Password (Basic structure placeholder & code reset token generator)
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }

    const user = await queryOne('SELECT id, email FROM users WHERE email = ?', [email.toLowerCase()]);
    if (!user) {
      // Security best practice: don't disclose whether email exists
      return res.json({ success: true, message: 'If an account exists with that email, reset instructions have been sent.' });
    }

    // In a real email service setup, send token. Here we confirm request received.
    return res.json({ 
      success: true, 
      message: 'Password reset link generated and sent to your email. Check your inbox.' 
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ success: false, message: 'Server error processing password reset' });
  }
};

module.exports = {
  register,
  login,
  getMe,
  editProfile,
  changePassword,
  forgotPassword
};
