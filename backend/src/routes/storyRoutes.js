const express = require('express');
const router = express.Router();
const { 
  getAllStories, getStoryById, createStory, updateStory, 
  deleteStory, toggleLike, toggleBookmark, getHomepageSections 
} = require('../controllers/storyController');
const { authenticateToken, optionalAuthenticateToken } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', optionalAuthenticateToken, getAllStories);
router.get('/home', getHomepageSections);
router.get('/:id', optionalAuthenticateToken, getStoryById);
router.post('/', authenticateToken, upload.single('cover_image'), createStory);
router.put('/:id', authenticateToken, upload.single('cover_image'), updateStory);
router.delete('/:id', authenticateToken, deleteStory);

router.post('/:id/like', authenticateToken, toggleLike);
router.post('/:id/bookmark', authenticateToken, toggleBookmark);

module.exports = router;
