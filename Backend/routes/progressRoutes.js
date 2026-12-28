const { owner } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/learningProgressController');

router.get('/:userId', owner(), ctrl.getUserProgress);
router.get('/:userId/:courseId', owner(), ctrl.getCourseProgress);
router.post('/mark', owner('userId', 'body'), ctrl.markLesson);
router.post('/unmark', owner('userId', 'body'), ctrl.unmarkLesson);

module.exports = router;
