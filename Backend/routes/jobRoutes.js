const { admin } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const {
  getAllJobs,
  getJobById,
  createJob,
  deleteJob
} = require('../controllers/jobController');

router.get('/', getAllJobs);
router.get('/:id', getJobById);
router.post('/', admin, createJob);
router.delete('/:id', admin, deleteJob);

module.exports = router;
