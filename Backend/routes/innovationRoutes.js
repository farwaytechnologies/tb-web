const { admin } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const {
  createInnovation,
  getAllInnovations,
  getInnovationById,
  updateInnovation,
  deleteInnovation
} = require('../controllers/innovationController');

// MAKE SURE these handlers are functions
router.post('/', admin, createInnovation);
router.get('/', getAllInnovations);
router.get('/:id', getInnovationById);
router.put('/:id', admin, updateInnovation);
router.delete('/:id', admin, deleteInnovation);

module.exports = router;
