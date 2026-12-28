const { owner } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const { getStudentReward } = require('../controllers/studentRewardController');

router.get('/:userId', owner(), getStudentReward);

module.exports = router;
