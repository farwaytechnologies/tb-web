const { admin, owner, user } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const { generateInvoice, getAllInvoices, getUserInvoices, getInvoiceById } = require('../controllers/invoiceController');

router.post('/generate', admin, generateInvoice);   // paid courses: enroll + invoice after payment
router.get('/', admin, getAllInvoices);
router.get('/user/:userId', owner(), getUserInvoices);
router.get('/:id', user, getInvoiceById);

module.exports = router;
