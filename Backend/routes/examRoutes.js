const { admin, owner } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const c = require('../controllers/examController');

router.get('/',              c.getAllExams);       // public list
router.get('/manage',        admin, c.getAllExamsFull);   // includes answers and attempts
router.get('/results/:userId', owner(), c.getUserResults);  // user results
router.get('/:id',           c.getExamById);       // single exam (no answers)
router.post('/',             admin, c.createExam);
router.put('/:id',           admin, c.updateExam);
router.delete('/:id',        admin, c.deleteExam);
router.post('/:id/submit',   owner('userId', 'body'), c.submitAttempt);

module.exports = router;
