const { query, queryOne } = require('../config/db');

// Get public profile by username
const getUserByUsername = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await queryOne(
      `SELECT id, name, username, avatar, bio, favorite_quote, website_url, twitter_url, instagram_url, created_at 
       FROM users WHERE username = ?`,
      [username.toLowerCase()]
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    // Get statistics
    const storiesStats = await queryOne(
      'SELECT COUNT(*) as published_count FROM stories WHERE author_id = ? AND status = "published"',
      [user.id]
    );

    const likesStats = await queryOne(
      'SELECT SUM(likes_count) as total_likes FROM stories WHERE author_id = ?',
      [user.id]
    );

    user.published_count = storiesStats ? storiesStats.published_count || 0 : 0;
    user.total_likes = likesStats ? likesStats.total_likes || 0 : 0;

    // Get published stories by this user
    const publishedStories = await query(
      `SELECT s.*, c.name as category_name, c.color as category_color, m.emoji as mood_emoji
       FROM stories s
       JOIN categories c ON s.category_id = c.id
       LEFT JOIN moods m ON s.mood_id = m.id
       WHERE s.author_id = ? AND s.status = 'published'
       ORDER BY s.created_at DESC`,
      [user.id]
    );

    return res.json({
      success: true,
      user,
      stories: publishedStories
    });
  } catch (err) {
    console.error('Get public user profile error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching user profile' });
  }
};

// Get current user's saved bookmarks
const getSavedBookmarks = async (req, res) => {
  try {
    const userId = req.user.id;

    const bookmarks = await query(
      `SELECT s.*, 
              u.name as author_name, u.username as author_username, u.avatar as author_avatar,
              c.name as category_name, c.color as category_color, m.emoji as mood_emoji,
              b.created_at as saved_at
       FROM bookmarks b
       JOIN stories s ON b.story_id = s.id
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       LEFT JOIN moods m ON s.mood_id = m.id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [userId]
    );

    return res.json({ success: true, bookmarks });
  } catch (err) {
    console.error('Get saved bookmarks error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching saved stories' });
  }
};

// Get user's drafts
const getUserDrafts = async (req, res) => {
  try {
    const userId = req.user.id;

    const drafts = await query(
      `SELECT s.*, c.name as category_name, c.color as category_color
       FROM stories s
       JOIN categories c ON s.category_id = c.id
       WHERE s.author_id = ? AND s.status = 'draft'
       ORDER BY s.updated_at DESC`,
      [userId]
    );

    return res.json({ success: true, drafts });
  } catch (err) {
    console.error('Get user drafts error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching drafts' });
  }
};

module.exports = {
  getUserByUsername,
  getSavedBookmarks,
  getUserDrafts
};
