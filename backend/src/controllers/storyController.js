const { query, queryOne } = require('../config/db');
const { calculateReadingTime } = require('../utils/readingTime');

// List / Search stories
const getAllStories = async (req, res) => {
  try {
    const { 
      search, category, mood, tag, country, state, city, 
      featured, status = 'published', author_id,
      sort = 'latest', page = 1, limit = 9 
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let whereConditions = [];

    // Filter by status (default published)
    if (status !== 'all') {
      whereConditions.push('s.status = ?');
      params.push(status);
    }

    if (author_id) {
      whereConditions.push('s.author_id = ?');
      params.push(author_id);
    }

    if (category) {
      whereConditions.push('(c.slug = ? OR c.id = ?)');
      params.push(category, category);
    }

    if (mood) {
      whereConditions.push('(m.slug = ? OR m.id = ?)');
      params.push(mood, mood);
    }

    if (tag) {
      whereConditions.push('s.tags LIKE ?');
      params.push(`%${tag}%`);
    }

    if (country) {
      whereConditions.push('s.country LIKE ?');
      params.push(`%${country}%`);
    }

    if (state) {
      whereConditions.push('s.state LIKE ?');
      params.push(`%${state}%`);
    }

    if (city) {
      whereConditions.push('s.city LIKE ?');
      params.push(`%${city}%`);
    }

    if (featured === 'true' || featured === '1') {
      whereConditions.push('s.is_featured = 1');
    }

    if (search) {
      whereConditions.push('(s.title LIKE ? OR s.subtitle LIKE ? OR s.content LIKE ? OR s.tags LIKE ? OR u.name LIKE ?)');
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }

    const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

    let orderBy = 's.created_at DESC';
    if (sort === 'trending' || sort === 'popular') {
      orderBy = '(s.likes_count * 2 + s.comments_count * 3 + s.views_count) DESC, s.created_at DESC';
    } else if (sort === 'most_liked') {
      orderBy = 's.likes_count DESC, s.created_at DESC';
    } else if (sort === 'oldest') {
      orderBy = 's.created_at ASC';
    }

    const sql = `
      SELECT s.*, 
             u.name as author_name, u.username as author_username, u.avatar as author_avatar,
             c.name as category_name, c.slug as category_slug, c.color as category_color, c.icon as category_icon,
             m.name as mood_name, m.emoji as mood_emoji, m.color as mood_color
      FROM stories s
      JOIN users u ON s.author_id = u.id
      JOIN categories c ON s.category_id = c.id
      LEFT JOIN moods m ON s.mood_id = m.id
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}
    `;

    const stories = await query(sql, params);

    // Get total count for pagination
    const countSql = `
      SELECT COUNT(*) as total
      FROM stories s
      JOIN users u ON s.author_id = u.id
      JOIN categories c ON s.category_id = c.id
      LEFT JOIN moods m ON s.mood_id = m.id
      ${whereClause}
    `;
    const totalResult = await queryOne(countSql, params);
    const total = totalResult ? totalResult.total : 0;

    return res.json({
      success: true,
      stories,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Get all stories error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching stories' });
  }
};

// Get single story by ID
const getStoryById = async (req, res) => {
  try {
    const storyId = req.params.id;
    const currentUserId = req.user ? req.user.id : null;

    // Increment views count
    await query('UPDATE stories SET views_count = views_count + 1 WHERE id = ?', [storyId]);

    const story = await queryOne(
      `SELECT s.*, 
              u.name as author_name, u.username as author_username, u.avatar as author_avatar, u.bio as author_bio, u.favorite_quote as author_quote,
              c.name as category_name, c.slug as category_slug, c.color as category_color, c.icon as category_icon,
              m.name as mood_name, m.emoji as mood_emoji, m.color as mood_color
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       LEFT JOIN moods m ON s.mood_id = m.id
       WHERE s.id = ?`,
      [storyId]
    );

    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }

    // Check if user has liked or bookmarked
    let isLiked = false;
    let isBookmarked = false;

    if (currentUserId) {
      const liked = await queryOne('SELECT id FROM likes WHERE user_id = ? AND story_id = ?', [currentUserId, storyId]);
      isLiked = !!liked;

      const bookmarked = await queryOne('SELECT id FROM bookmarks WHERE user_id = ? AND story_id = ?', [currentUserId, storyId]);
      isBookmarked = !!bookmarked;
    }

    // Get related stories (same category or mood)
    const relatedStories = await query(
      `SELECT s.id, s.title, s.subtitle, s.cover_image, s.reading_time, s.created_at,
              u.name as author_name, u.avatar as author_avatar, c.name as category_name
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       WHERE (s.category_id = ? OR s.mood_id = ?) AND s.id != ? AND s.status = "published"
       ORDER BY s.created_at DESC
       LIMIT 3`,
      [story.category_id, story.mood_id || 0, storyId]
    );

    return res.json({
      success: true,
      story: {
        ...story,
        is_liked: isLiked,
        is_bookmarked: isBookmarked
      },
      relatedStories
    });
  } catch (err) {
    console.error('Get story error:', err);
    return res.status(500).json({ success: false, message: 'Server error fetching story details' });
  }
};

// Create new story
const createStory = async (req, res) => {
  try {
    const { 
      title, subtitle, content, category_id, mood_id, tags, 
      country, state, city, latitude, longitude, status = 'published' 
    } = req.body;

    if (!title || !content || !category_id) {
      return res.status(400).json({ success: false, message: 'Title, content, and category are required' });
    }

    let cover_image = null;
    if (req.file) {
      cover_image = `/uploads/${req.file.filename}`;
    } else if (req.body.cover_image) {
      cover_image = req.body.cover_image;
    }

    const reading_time = calculateReadingTime(content);

    const result = await query(
      `INSERT INTO stories 
       (author_id, title, subtitle, content, cover_image, category_id, mood_id, tags, country, state, city, latitude, longitude, reading_time, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id, title, subtitle || null, content, cover_image, 
        category_id, mood_id || null, tags || null, 
        country || null, state || null, city || null, 
        latitude ? parseFloat(latitude) : null, 
        longitude ? parseFloat(longitude) : null, 
        reading_time, status
      ]
    );

    const newStoryId = result.insertId;

    return res.status(201).json({
      success: true,
      message: status === 'draft' ? 'Draft saved successfully' : 'Story published successfully!',
      storyId: newStoryId
    });
  } catch (err) {
    console.error('Create story error:', err);
    return res.status(500).json({ success: false, message: 'Server error creating story' });
  }
};

// Update story
const updateStory = async (req, res) => {
  try {
    const storyId = req.params.id;
    const { 
      title, subtitle, content, category_id, mood_id, tags, 
      country, state, city, latitude, longitude, status 
    } = req.body;

    const existingStory = await queryOne('SELECT * FROM stories WHERE id = ?', [storyId]);
    if (!existingStory) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }

    if (existingStory.author_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to edit this story' });
    }

    let cover_image = existingStory.cover_image;
    if (req.file) {
      cover_image = `/uploads/${req.file.filename}`;
    } else if (req.body.cover_image !== undefined) {
      cover_image = req.body.cover_image;
    }

    const newContent = content || existingStory.content;
    const reading_time = calculateReadingTime(newContent);

    await query(
      `UPDATE stories SET
        title = ?, subtitle = ?, content = ?, cover_image = ?, category_id = ?, 
        mood_id = ?, tags = ?, country = ?, state = ?, city = ?, 
        latitude = ?, longitude = ?, reading_time = ?, status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        title || existingStory.title,
        subtitle !== undefined ? subtitle : existingStory.subtitle,
        newContent,
        cover_image,
        category_id || existingStory.category_id,
        mood_id !== undefined ? mood_id : existingStory.mood_id,
        tags !== undefined ? tags : existingStory.tags,
        country !== undefined ? country : existingStory.country,
        state !== undefined ? state : existingStory.state,
        city !== undefined ? city : existingStory.city,
        latitude ? parseFloat(latitude) : existingStory.latitude,
        longitude ? parseFloat(longitude) : existingStory.longitude,
        reading_time,
        status || existingStory.status,
        storyId
      ]
    );

    return res.json({ success: true, message: 'Story updated successfully' });
  } catch (err) {
    console.error('Update story error:', err);
    return res.status(500).json({ success: false, message: 'Server error updating story' });
  }
};

// Delete story
const deleteStory = async (req, res) => {
  try {
    const storyId = req.params.id;
    const existingStory = await queryOne('SELECT * FROM stories WHERE id = ?', [storyId]);

    if (!existingStory) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }

    if (existingStory.author_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this story' });
    }

    await query('DELETE FROM stories WHERE id = ?', [storyId]);
    return res.json({ success: true, message: 'Story deleted successfully' });
  } catch (err) {
    console.error('Delete story error:', err);
    return res.status(500).json({ success: false, message: 'Server error deleting story' });
  }
};

// Toggle Like
const toggleLike = async (req, res) => {
  try {
    const storyId = req.params.id;
    const userId = req.user.id;

    const story = await queryOne('SELECT author_id, title FROM stories WHERE id = ?', [storyId]);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Story not found' });
    }

    const existingLike = await queryOne('SELECT id FROM likes WHERE user_id = ? AND story_id = ?', [userId, storyId]);

    if (existingLike) {
      // Remove like
      await query('DELETE FROM likes WHERE user_id = ? AND story_id = ?', [userId, storyId]);
      await query('UPDATE stories SET likes_count = GREATEST(0, likes_count - 1) WHERE id = ?', [storyId]);
      
      const updatedStory = await queryOne('SELECT likes_count FROM stories WHERE id = ?', [storyId]);
      return res.json({ success: true, liked: false, likes_count: updatedStory.likes_count });
    } else {
      // Add like
      await query('INSERT INTO likes (user_id, story_id) VALUES (?, ?)', [userId, storyId]);
      await query('UPDATE stories SET likes_count = likes_count + 1 WHERE id = ?', [storyId]);

      // Trigger notification if not liking own story
      if (story.author_id !== userId) {
        await query(
          `INSERT INTO notifications (user_id, actor_id, type, message, story_id) VALUES (?, ?, 'like', ?, ?)`,
          [story.author_id, userId, `${req.user.name} liked your story "${story.title.substring(0, 30)}..."`, storyId]
        );
      }

      const updatedStory = await queryOne('SELECT likes_count FROM stories WHERE id = ?', [storyId]);
      return res.json({ success: true, liked: true, likes_count: updatedStory.likes_count });
    }
  } catch (err) {
    console.error('Toggle like error:', err);
    return res.status(500).json({ success: false, message: 'Server error processing like' });
  }
};

// Toggle Bookmark
const toggleBookmark = async (req, res) => {
  try {
    const storyId = req.params.id;
    const userId = req.user.id;

    const existingBookmark = await queryOne('SELECT id FROM bookmarks WHERE user_id = ? AND story_id = ?', [userId, storyId]);

    if (existingBookmark) {
      await query('DELETE FROM bookmarks WHERE user_id = ? AND story_id = ?', [userId, storyId]);
      await query('UPDATE stories SET bookmarks_count = GREATEST(0, bookmarks_count - 1) WHERE id = ?', [storyId]);
      return res.json({ success: true, bookmarked: false, message: 'Story removed from saved bookmarks' });
    } else {
      await query('INSERT INTO bookmarks (user_id, story_id) VALUES (?, ?)', [userId, storyId]);
      await query('UPDATE stories SET bookmarks_count = bookmarks_count + 1 WHERE id = ?', [storyId]);
      return res.json({ success: true, bookmarked: true, message: 'Story saved to bookmarks' });
    }
  } catch (err) {
    console.error('Toggle bookmark error:', err);
    return res.status(500).json({ success: false, message: 'Server error processing bookmark' });
  }
};

// Get Homepage Sections Data
const getHomepageSections = async (req, res) => {
  try {
    // Featured Story of the Week
    const featuredStory = await queryOne(
      `SELECT s.*, 
              u.name as author_name, u.username as author_username, u.avatar as author_avatar,
              c.name as category_name, c.color as category_color, m.name as mood_name, m.emoji as mood_emoji
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       LEFT JOIN moods m ON s.mood_id = m.id
       WHERE s.is_featured = 1 AND s.status = "published"
       ORDER BY s.updated_at DESC LIMIT 1`
    ) || await queryOne(
      `SELECT s.*, 
              u.name as author_name, u.username as author_username, u.avatar as author_avatar,
              c.name as category_name, c.color as category_color, m.name as mood_name, m.emoji as mood_emoji
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       LEFT JOIN moods m ON s.mood_id = m.id
       WHERE s.status = "published"
       ORDER BY s.likes_count DESC LIMIT 1`
    );

    // Trending Stories
    const trending = await query(
      `SELECT s.*, u.name as author_name, u.avatar as author_avatar, c.name as category_name, c.color as category_color
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       WHERE s.status = "published"
       ORDER BY s.likes_count DESC, s.views_count DESC LIMIT 4`
    );

    // Latest Stories
    const latest = await query(
      `SELECT s.*, u.name as author_name, u.avatar as author_avatar, c.name as category_name, c.color as category_color, m.emoji as mood_emoji
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       LEFT JOIN moods m ON s.mood_id = m.id
       WHERE s.status = "published"
       ORDER BY s.created_at DESC LIMIT 6`
    );

    // Travel Stories
    const travelStories = await query(
      `SELECT s.*, u.name as author_name, u.avatar as author_avatar, c.name as category_name
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       WHERE c.slug = "travel-stories" AND s.status = "published"
       ORDER BY s.created_at DESC LIMIT 4`
    );

    // Cozy Reads
    const cozyReads = await query(
      `SELECT s.*, u.name as author_name, u.avatar as author_avatar, c.name as category_name
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       WHERE c.slug = "cozy-reads" AND s.status = "published"
       ORDER BY s.created_at DESC LIMIT 4`
    );

    // Motivational Stories
    const motivationalStories = await query(
      `SELECT s.*, u.name as author_name, u.avatar as author_avatar, c.name as category_name
       FROM stories s
       JOIN users u ON s.author_id = u.id
       JOIN categories c ON s.category_id = c.id
       WHERE (c.slug = "motivational" OR c.slug = "inspirational") AND s.status = "published"
       ORDER BY s.created_at DESC LIMIT 4`
    );

    // Top Writers
    const topWriters = await query(
      `SELECT u.id, u.name, u.username, u.avatar, u.bio, u.favorite_quote,
              COUNT(s.id) as published_stories, SUM(s.likes_count) as total_likes
       FROM users u
       JOIN stories s ON u.id = s.author_id
       WHERE s.status = "published"
       GROUP BY u.id
       ORDER BY total_likes DESC LIMIT 5`
    );

    return res.json({
      success: true,
      featuredStory,
      trending,
      latest,
      travelStories,
      cozyReads,
      motivationalStories,
      topWriters
    });
  } catch (err) {
    console.error('Homepage data error:', err);
    return res.status(500).json({ success: false, message: 'Server error loading home sections' });
  }
};

module.exports = {
  getAllStories,
  getStoryById,
  createStory,
  updateStory,
  deleteStory,
  toggleLike,
  toggleBookmark,
  getHomepageSections
};
