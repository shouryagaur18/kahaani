-- Kahaani Storytelling Platform Database Schema (MySQL 8.0+)

CREATE DATABASE IF NOT EXISTS kahaani_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kahaani_db;

-- --------------------------------------------------------
-- Users Table
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('guest', 'user', 'admin') DEFAULT 'user',
  avatar VARCHAR(255) DEFAULT NULL,
  bio TEXT DEFAULT NULL,
  favorite_quote VARCHAR(255) DEFAULT NULL,
  website_url VARCHAR(255) DEFAULT NULL,
  twitter_url VARCHAR(255) DEFAULT NULL,
  instagram_url VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- --------------------------------------------------------
-- Categories Table
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  icon VARCHAR(50) DEFAULT 'BookOpen',
  color VARCHAR(50) DEFAULT '#C86D51'
);

-- --------------------------------------------------------
-- Moods Table
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS moods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  slug VARCHAR(50) NOT NULL UNIQUE,
  emoji VARCHAR(10),
  color VARCHAR(50) DEFAULT '#6B7A59'
);

-- --------------------------------------------------------
-- Stories Table
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS stories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  author_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255) DEFAULT NULL,
  content LONGTEXT NOT NULL,
  cover_image VARCHAR(255) DEFAULT NULL,
  category_id INT NOT NULL,
  mood_id INT DEFAULT NULL,
  tags VARCHAR(255) DEFAULT NULL, -- Comma separated tags
  country VARCHAR(100) DEFAULT NULL,
  state VARCHAR(100) DEFAULT NULL,
  city VARCHAR(100) DEFAULT NULL,
  latitude DECIMAL(10, 8) DEFAULT NULL,
  longitude DECIMAL(11, 8) DEFAULT NULL,
  reading_time INT DEFAULT 1, -- in minutes
  status ENUM('draft', 'published') DEFAULT 'published',
  is_featured BOOLEAN DEFAULT FALSE,
  likes_count INT DEFAULT 0,
  bookmarks_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  views_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
  FOREIGN KEY (mood_id) REFERENCES moods(id) ON DELETE SET NULL
);

-- --------------------------------------------------------
-- Likes Table
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS likes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  story_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_like (user_id, story_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Bookmarks Table
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookmarks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  story_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_bookmark (user_id, story_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Comments Table
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  story_id INT NOT NULL,
  user_id INT NOT NULL,
  parent_id INT DEFAULT NULL, -- For nested replies
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Notifications Table
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL, -- Recipient
  actor_id INT DEFAULT NULL, -- User who performed action
  type ENUM('like', 'comment', 'featured', 'system') NOT NULL,
  message VARCHAR(255) NOT NULL,
  story_id INT DEFAULT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
);

-- --------------------------------------------------------
-- Seed Initial Categories & Moods
-- --------------------------------------------------------
INSERT IGNORE INTO categories (id, name, slug, description, icon, color) VALUES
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

INSERT IGNORE INTO moods (id, name, slug, emoji, color) VALUES
(1, 'Happy', 'happy', '😊', '#E6B2A3'),
(2, 'Emotional', 'emotional', '🥺', '#9B452B'),
(3, 'Funny', 'funny', '😄', '#D3BC9E'),
(4, 'Peaceful', 'peaceful', '🌿', '#6B7A59'),
(5, 'Inspirational', 'inspirational', '✨', '#C86D51'),
(6, 'Motivational', 'motivational', '🔥', '#9B452B'),
(7, 'Adventurous', 'adventurous', '🎒', '#47533A'),
(8, 'Heartwarming', 'heartwarming', '☕', '#4A3525');
