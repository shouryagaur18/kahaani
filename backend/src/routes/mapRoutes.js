const express = require('express');
const router = express.Router();
const { getMappedStories } = require('../controllers/mapController');

router.get('/stories', getMappedStories);

module.exports = router;
