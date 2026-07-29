const { query, queryOne } = require('../config/db');

// Get overall platform statistics
const getAdminStats = async (req, res) => {
  try {
    const userCount = await queryOne('SELECT COUNT(*) as count FROM users');
    const storyCount = await queryOne('SELECT COUNT(*) as count FROM stories WHERE status = "published"');
    const draftCount = await queryOne('SELECT COUNT(*) as count FROM stories WHERE status = "draft"');
    const likeCount = await queryOne('SELECT COUNT(*) as count FROM likes');
    const commentCount = await queryOne('SELECT COUNT(*) as count FROM comments');

    const recentUsers = await query(
      'SELECT id, name, username, email, role, avatar, created_at FROM users ORDER BY created_at DESC LIMIT 5'
    );

    const recentStories = await query(
      `SELECT s.id, s.title, s.is_featured, s.status, s.created_at, u.name as author_name, c.name as category_name
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       ORDER BY s.created_at DESC LIMIT 5`
    );

    return res.json({
      success: true,
      stats: {
        totalUsers: userCount ? userCount.count : 0,
        totalStories: storyCount ? storyCount.count : 0,
        totalDrafts: draftCount ? draftCount.count : 0,
        totalLikes: likeCount ? likeCount.count : 0,
        totalComments: commentCount ? commentCount.count : 0
      },
      recentUsers,
      recentStories
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching admin stats' });
  }
};

// Manage users (List all users)
const getUsersList = async (req, res) => {
  try {
    const users = await query(
      `SELECT u.id, u.name, u.username, u.email, u.role, u.avatar, u.created_at,
              COUNT(s.id) as stories_count
       FROM users u
       LEFT JOIN stories s ON u.id = s.author_id
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );

    return res.json({ success: true, users });
  } catch (err) {
    console.error('Admin get users error:', err);
    return res.status(500).json({ success: false, message: 'Server error loading users' });
  }
};

// Toggle user role (user <-> admin)
const toggleUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role specified' });
    }

    await query('UPDATE users SET role = ? WHERE id = ?', [role, userId]);
    return res.json({ success: true, message: `User role updated to ${role}` });
  } catch (err) {
    console.error('Toggle role error:', err);
    return res.status(500).json({ success: false, message: 'Server error updating user role' });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account' });
    }

    await query('DELETE FROM users WHERE id = ?', [userId]);
    return res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    console.error('Delete user error:', err);
    return res.status(500).json({ success: false, message: 'Server error deleting user' });
  }
};

// Toggle Featured Story status
const toggleFeatureStory = async (req, res) => {
  try {
    const { storyId } = req.params;
    const story = await queryOne('SELECT is_featured, title, author_id FROM stories WHERE id = ?', [storyId]);

    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }

    const newFeaturedStatus = story.is_featured ? 0 : 1;
    await query('UPDATE stories SET is_featured = ? WHERE id = ?', [newFeaturedStatus, storyId]);

    // Send notification if story gets featured
    if (newFeaturedStatus === 1) {
      await query(
        `INSERT INTO notifications (user_id, actor_id, type, message, story_id) VALUES (?, ?, 'featured', ?, ?)`,
        [story.author_id, req.user.id, `Congratulations! Your story "${story.title.substring(0, 30)}..." was featured by editors!`, storyId]
      );
    }

    return res.json({ 
      success: true, 
      is_featured: !!newFeaturedStatus, 
      message: newFeaturedStatus ? 'Story marked as Featured Story of the Week' : 'Story removed from Featured'
    });
  } catch (err) {
    console.error('Toggle feature error:', err);
    return res.status(500).json({ success: false, message: 'Server error featuring story' });
  }
};

module.exports = {
  getAdminStats,
  getUsersList,
  toggleUserRole,
  deleteUser,
  toggleFeatureStory
};
