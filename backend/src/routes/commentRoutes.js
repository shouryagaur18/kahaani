const express = require('express');
const router = express.Router();
const { getCommentsByStory, addComment, editComment, deleteComment } = require('../controllers/commentController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/story/:storyId', getCommentsByStory);
router.post('/', authenticateToken, addComment);
router.put('/:id', authenticateToken, editComment);
router.delete('/:id', authenticateToken, deleteComment);

module.exports = router;
