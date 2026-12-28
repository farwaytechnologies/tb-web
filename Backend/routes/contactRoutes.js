const { admin } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');

router.post('/', contactController.submitMessage); // Public
router.get('/', admin, contactController.getAllMessages);
router.delete('/:id', admin, contactController.deleteSingleMessage);

module.exports = router;
