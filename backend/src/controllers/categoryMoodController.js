const { query } = require('../config/db');

const getCategories = async (req, res) => {
  try {
    const categories = await query('SELECT * FROM categories ORDER BY name ASC');
    return res.json({ success: true, categories });
  } catch (err) {
    console.error('Get categories error:', err);
    return res.status(500).json({ success: false, message: 'Server error loading categories' });
  }
};

const getMoods = async (req, res) => {
  try {
    const moods = await query('SELECT * FROM moods ORDER BY id ASC');
    return res.json({ success: true, moods });
  } catch (err) {
    console.error('Get moods error:', err);
    return res.status(500).json({ success: false, message: 'Server error loading moods' });
  }
};

module.exports = { getCategories, getMoods };
