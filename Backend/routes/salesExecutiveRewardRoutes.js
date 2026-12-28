const { admin, owner } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const {
  getReward,
  requestWithdrawal,
  getAllRewards,
  resolveWithdrawal,
} = require('../controllers/salesExecutiveRewardController');

// Admin
router.get('/admin/all', admin, getAllRewards);
router.put('/admin/withdraw/:withdrawId', admin, resolveWithdrawal);

// Sales executive
router.get('/:userId', owner('userId', 'params', 'sales_executive'), getReward);
router.post('/:userId/withdraw', owner('userId', 'params', 'sales_executive'), requestWithdrawal);

module.exports = router;
