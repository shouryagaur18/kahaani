const { query, queryOne } = require('../config/db');

// Get comments for a story
const getCommentsByStory = async (req, res) => {
  try {
    const { storyId } = req.params;

    const comments = await query(
      `SELECT c.*, u.name as user_name, u.username as user_username, u.avatar as user_avatar
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.story_id = ?
       ORDER BY c.created_at ASC`,
      [storyId]
    );

    // Structure parent and nested child comments
    const commentMap = {};
    const rootComments = [];

    comments.forEach(comment => {
      comment.replies = [];
      commentMap[comment.id] = comment;
    });

    comments.forEach(comment => {
      if (comment.parent_id && commentMap[comment.parent_id]) {
        commentMap[comment.parent_id].replies.push(comment);
      } else {
        rootComments.push(comment);
      }
    });

    return res.json({ success: true, comments: rootComments });
  } catch (err) {
    console.error('Get comments error:', err);
    return res.status(500).json({ success: false, message: 'Server error loading comments' });
  }
};

// Add comment
const addComment = async (req, res) => {
  try {
    const { storyId, content, parentId } = req.body;
    const userId = req.user.id;

    if (!storyId || !content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Story ID and comment text are required' });
    }

    const story = await queryOne('SELECT author_id, title FROM stories WHERE id = ?', [storyId]);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }

    const result = await query(
      'INSERT INTO comments (story_id, user_id, parent_id, content) VALUES (?, ?, ?, ?)',
      [storyId, userId, parentId || null, content.trim()]
    );

    await query('UPDATE stories SET comments_count = comments_count + 1 WHERE id = ?', [storyId]);

    // Send notification to author if commented by someone else
    if (story.author_id !== userId) {
      await query(
        `INSERT INTO notifications (user_id, actor_id, type, message, story_id) VALUES (?, ?, 'comment', ?, ?)`,
        [story.author_id, userId, `${req.user.name} commented on your story "${story.title.substring(0, 30)}..."`, storyId]
      );
    }

    const newComment = await queryOne(
      `SELECT c.*, u.name as user_name, u.username as user_username, u.avatar as user_avatar
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = ?`,
      [result.insertId]
    );
    newComment.replies = [];

    return res.status(201).json({ success: true, message: 'Comment posted', comment: newComment });
  } catch (err) {
    console.error('Add comment error:', err);
    return res.status(500).json({ success: false, message: 'Server error adding comment' });
  }
};

// Edit comment
const editComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const comment = await queryOne('SELECT * FROM comments WHERE id = ?', [id]);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to edit this comment' });
    }

    await query('UPDATE comments SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [content.trim(), id]);
    return res.json({ success: true, message: 'Comment updated successfully' });
  } catch (err) {
    console.error('Edit comment error:', err);
    return res.status(500).json({ success: false, message: 'Server error updating comment' });
  }
};

// Delete comment
const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const comment = await queryOne('SELECT * FROM comments WHERE id = ?', [id]);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this comment' });
    }

    await query('DELETE FROM comments WHERE id = ?', [id]);
    await query('UPDATE stories SET comments_count = GREATEST(0, comments_count - 1) WHERE id = ?', [comment.story_id]);

    return res.json({ success: true, message: 'Comment deleted successfully' });
  } catch (err) {
    console.error('Delete comment error:', err);
    return res.status(500).json({ success: false, message: 'Server error deleting comment' });
  }
};

module.exports = {
  getCommentsByStory,
  addComment,
  editComment,
  deleteComment
};
