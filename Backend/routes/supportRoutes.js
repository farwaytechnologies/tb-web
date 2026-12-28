const { admin } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const supportController = require('../controllers/supportController');

router.get('/', supportController.getCategories);
router.post('/', admin, supportController.createCategory);
router.put('/:id', admin, supportController.updateCategory);
router.delete('/:id', admin, supportController.deleteCategory);

module.exports = router;
