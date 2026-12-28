const { owner } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const { getSEReport } = require('../controllers/seReportController');

router.get('/:userId', owner('userId', 'params', 'sales_executive'), getSEReport);

module.exports = router;
