const express = require('express');
const router = express.Router();
const { getTitleSuggestions, improveGrammar, generateSummary, detectMood } = require('../controllers/aiController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.post('/title-suggestions', authenticateToken, getTitleSuggestions);
router.post('/improve-grammar', authenticateToken, improveGrammar);
router.post('/summary', authenticateToken, generateSummary);
router.post('/detect-mood', authenticateToken, detectMood);

module.exports = router;
