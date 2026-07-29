const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
const fs = require('fs');

let mysqlPool = null;
let sqliteDb = null;
let dbType = 'mysql';

async function initDb() {
  // Try MySQL connection
  try {
    const host = process.env.DB_HOST || 'localhost';
    const user = process.env.DB_USER || 'root';
    const password = process.env.DB_PASSWORD || '';
    const database = process.env.DB_NAME || 'kahaani_db';
    const port = process.env.DB_PORT || 3306;

    mysqlPool = mysql.createPool({
      host,
      user,
      password,
      database,
      port,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test connection
    const connection = await mysqlPool.getConnection();
    connection.release();
    dbType = 'mysql';
    console.log(' Successfully connected to MySQL database:', database);
    return;
  } catch (err) {
    console.warn(' MySQL connection failed (Host unreachable or service stopped). Falling back to SQLite for seamless local execution.');
    dbType = 'sqlite';
    
    const dbPath = path.resolve(__dirname, '../../kahaani.sqlite');
    sqliteDb = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    // Enable foreign keys in SQLite
    await sqliteDb.run('PRAGMA foreign_keys = ON;');

    // Create tables in SQLite
    await sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        avatar TEXT DEFAULT NULL,
        bio TEXT DEFAULT NULL,
        favorite_quote TEXT DEFAULT NULL,
        website_url TEXT DEFAULT NULL,
        twitter_url TEXT DEFAULT NULL,
        instagram_url TEXT DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        slug TEXT NOT NULL UNIQUE,
        description TEXT,
        icon TEXT DEFAULT 'BookOpen',
        color TEXT DEFAULT '#C86D51'
      );

      CREATE TABLE IF NOT EXISTS moods (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        slug TEXT NOT NULL UNIQUE,
        emoji TEXT,
        color TEXT DEFAULT '#6B7A59'
      );

      CREATE TABLE IF NOT EXISTS stories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT DEFAULT NULL,
        content TEXT NOT NULL,
        cover_image TEXT DEFAULT NULL,
        category_id INTEGER NOT NULL,
        mood_id INTEGER DEFAULT NULL,
        tags TEXT DEFAULT NULL,
        country TEXT DEFAULT NULL,
        state TEXT DEFAULT NULL,
        city TEXT DEFAULT NULL,
        latitude REAL DEFAULT NULL,
        longitude REAL DEFAULT NULL,
        reading_time INTEGER DEFAULT 1,
        status TEXT DEFAULT 'published',
        is_featured INTEGER DEFAULT 0,
        likes_count INTEGER DEFAULT 0,
        bookmarks_count INTEGER DEFAULT 0,
        comments_count INTEGER DEFAULT 0,
        views_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
        FOREIGN KEY (mood_id) REFERENCES moods(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS likes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        story_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, story_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS bookmarks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        story_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, story_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        story_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        parent_id INTEGER DEFAULT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        actor_id INTEGER DEFAULT NULL,
        type TEXT NOT NULL,
        message TEXT NOT NULL,
        story_id INTEGER DEFAULT NULL,
        is_read INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
      );

      INSERT OR IGNORE INTO categories (id, name, slug, description, icon, color) VALUES
      (1, 'Travel Stories', 'travel-stories', 'Wanderlust, scenic mountain trails, quiet beaches, and journeys across the world.', 'Compass', '#C86D51'),
      (2, 'Hidden Places', 'hidden-places', 'Secret alleyways, quiet mountain cafes, and unexplored vintage corners.', 'MapPin', '#6B7A59'),
      (3, 'Personal Experiences', 'personal-experiences', 'Intimate memoirs, vulnerable moments, and reflections on life path.', 'Heart', '#4A3525'),
      (4, 'Inspirational', 'inspirational', 'Tales of resilience, overcoming obstacles, and rediscovering passion.', 'Sparkles', '#D3BC9E'),
      (5, 'Motivational', 'motivational', 'Sparks of energy to push forward and pursue your dreams with warmth.', 'Zap', '#C86D51'),
      (6, 'Student Life', 'student-life', 'Late night study sessions, hostel friendships, and campus nostalgia.', 'GraduationCap', '#6B7A59'),
      (7, 'Life Lessons', 'life-lessons', 'Wisdom passed through generations, quiet realizations, and epiphanies.', 'BookOpen', '#4A3525'),
      (8, 'Cozy Reads', 'cozy-reads', 'Stories best read with a hot cup of tea or coffee on a rainy afternoon.', 'Coffee', '#9B452B'),
      (9, 'Culture & Traditions', 'culture-traditions', 'Folk tales, heritage, traditional festivals, and family recipes.', 'Feather', '#6B7A59'),
      (10, 'Daily Diary', 'daily-diary', 'Soft daily reflections, peaceful mornings, and simple everyday joys.', 'Sun', '#D3BC9E');

      INSERT OR IGNORE INTO moods (id, name, slug, emoji, color) VALUES
      (1, 'Happy', 'happy', '😊', '#E6B2A3'),
      (2, 'Emotional', 'emotional', '🥺', '#9B452B'),
      (3, 'Funny', 'funny', '😄', '#D3BC9E'),
      (4, 'Peaceful', 'peaceful', '🌿', '#6B7A59'),
      (5, 'Inspirational', 'inspirational', '✨', '#C86D51'),
      (6, 'Motivational', 'motivational', '🔥', '#9B452B'),
      (7, 'Adventurous', 'adventurous', '🎒', '#47533A'),
      (8, 'Heartwarming', 'heartwarming', '☕', '#4A3525');
    `);

    console.log(' Successfully initialized fallback SQLite database engine.');
  }
}

// Unified query wrapper for MySQL & SQLite
async function query(sql, params = []) {
  if (dbType === 'mysql') {
    const [rows] = await mysqlPool.execute(sql, params);
    return rows;
  } else {
    // For SQLite, handle INSERT vs SELECT syntax differences cleanly
    const isInsertOrUpdate = /^\s*(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(sql);
    if (isInsertOrUpdate) {
      const result = await sqliteDb.run(sql, params);
      return { insertId: result.lastID, affectedRows: result.changes };
    } else {
      const rows = await sqliteDb.all(sql, params);
      return rows;
    }
  }
}

async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return Array.isArray(rows) ? rows[0] || null : rows;
}

module.exports = {
  initDb,
  query,
  queryOne,
  getDbType: () => dbType
};
