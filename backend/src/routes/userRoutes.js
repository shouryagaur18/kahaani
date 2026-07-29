const express = require('express');
const router = express.Router();
const { getUserByUsername, getSavedBookmarks, getUserDrafts } = require('../controllers/userController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/saved', authenticateToken, getSavedBookmarks);
router.get('/drafts', authenticateToken, getUserDrafts);
router.get('/:username', getUserByUsername);

module.exports = router;
