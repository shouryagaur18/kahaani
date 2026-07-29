const express = require('express');
const router = express.Router();
const { getAdminStats, getUsersList, toggleUserRole, deleteUser, toggleFeatureStory } = require('../controllers/adminController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/stats', getAdminStats);
router.get('/users', getUsersList);
router.put('/users/:userId/role', toggleUserRole);
router.delete('/users/:userId', deleteUser);
router.put('/stories/:storyId/feature', toggleFeatureStory);

module.exports = router;
