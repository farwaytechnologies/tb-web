const { admin, owner } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const { getReferralInfo, getAllReferrals } = require('../controllers/referralController');

router.get('/admin/all', admin, getAllReferrals);
router.get('/:userId', owner(), getReferralInfo);

module.exports = router;
