const { admin, owner, roles } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const {
  saveTutorRewards,
  getTutorReward,
  getLeaderboard,
  getAllTutorRewards,
  adjustBonusPoints,
  resetTutorReward
} = require('../controllers/tutorRewardController');

// Static routes FIRST — before any :param routes
router.get('/leaderboard', roles('admin', 'tutor'), getLeaderboard);
router.get('/admin/all', admin, getAllTutorRewards);
router.post('/admin/bonus/:tutorId', admin, adjustBonusPoints);
router.delete('/admin/reset/:tutorId', admin, resetTutorReward);

// Param routes LAST
router.get('/tutor/:tutorId', owner('tutorId', 'params', 'tutor'), getTutorReward);
router.post('/tutor/:tutorId', admin, saveTutorRewards);

module.exports = router;
