const { query } = require('../config/db');

// Get user notifications
const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    const notifications = await query(
      `SELECT n.*, u.name as actor_name, u.avatar as actor_avatar
       FROM notifications n
       LEFT JOIN users u ON n.actor_id = u.id
       WHERE n.user_id = ?
       ORDER BY n.created_at DESC LIMIT 20`,
      [userId]
    );

    return res.json({ success: true, notifications });
  } catch (err) {
    console.error('Get notifications error:', err);
    return res.status(500).json({ success: false, message: 'Server error loading notifications' });
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (id === 'all') {
      await query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [userId]);
    } else {
      await query('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, userId]);
    }

    return res.json({ success: true, message: 'Notifications marked as read' });
  } catch (err) {
    console.error('Mark notification read error:', err);
    return res.status(500).json({ success: false, message: 'Server error updating notifications' });
  }
};

module.exports = {
  getUserNotifications,
  markAsRead
};
