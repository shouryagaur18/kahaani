const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { initDb, getDbType } = require('./src/config/db');
const { seed } = require('./src/utils/seed');

// Import routes
const authRoutes = require('./src/routes/authRoutes');
const storyRoutes = require('./src/routes/storyRoutes');
const { getCategories, getMoods } = require('./src/controllers/categoryMoodController');
const commentRoutes = require('./src/routes/commentRoutes');
const mapRoutes = require('./src/routes/mapRoutes');
const aiRoutes = require('./src/routes/aiRoutes');
const userRoutes = require('./src/routes/userRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS
app.use(cors({
  origin: '*', // Allow all origins for dev/preview
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads route
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/stories', storyRoutes);
app.get('/api/categories', getCategories);
app.get('/api/moods', getMoods);
app.use('/api/comments', commentRoutes);
app.use('/api/map', mapRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// API Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'Kahaani API',
    database: getDbType(),
    timestamp: new Date().toISOString()
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Server & Init Database
async function startServer() {
  try {
    await initDb();
    await seed();
    app.listen(PORT, () => {
      console.log(` Kahaani Backend API running on port ${PORT}`);
      console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(` Database Engine Active: ${getDbType().toUpperCase()}`);
    });
  } catch (err) {
    console.error('Failed to start Kahaani server:', err);
    process.exit(1);
  }
}

startServer();
