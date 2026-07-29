const { query } = require('../config/db');

// Get all stories that have geographic coordinates / location metadata for map display
const getMappedStories = async (req, res) => {
  try {
    const { region } = req.query; // 'india', 'world', or null

    let sql = `
      SELECT s.id, s.title, s.subtitle, s.cover_image, s.country, s.state, s.city, 
             s.latitude, s.longitude, s.reading_time, s.likes_count, s.created_at,
             u.name as author_name, u.avatar as author_avatar,
             c.name as category_name, c.color as category_color,
             m.emoji as mood_emoji, m.name as mood_name
      FROM stories s
      JOIN users u ON s.author_id = u.id
      JOIN categories c ON s.category_id = c.id
      LEFT JOIN moods m ON s.mood_id = m.id
      WHERE s.status = 'published' AND (s.latitude IS NOT NULL AND s.longitude IS NOT NULL OR s.country IS NOT NULL)
    `;

    const params = [];
    if (region === 'india') {
      sql += ` AND (s.country LIKE '%India%' OR s.latitude BETWEEN 8.0 AND 37.0)`;
    }

    sql += ` ORDER BY s.created_at DESC`;

    const stories = await query(sql, params);

    return res.json({
      success: true,
      count: stories.length,
      stories
    });
  } catch (err) {
    console.error('Get mapped stories error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching map stories' });
  }
};

module.exports = { getMappedStories };
