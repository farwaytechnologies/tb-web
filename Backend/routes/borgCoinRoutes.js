const { owner, admin } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const {
  getWallet,
  transferPointsToCoins,
  requestWithdrawal,
  getAllWithdrawals,
  resolveWithdrawal,
  getAdminSettings,
  updateSettings
} = require('../controllers/borgCoinController');

// Tutor
router.get('/wallet/:tutorId', owner('tutorId', 'params', 'tutor'), getWallet);
router.post('/transfer', owner('tutorId', 'body', 'tutor'), transferPointsToCoins);
router.post('/withdraw', owner('tutorId', 'body', 'tutor'), requestWithdrawal);

// Admin
router.get('/admin/withdrawals', admin, getAllWithdrawals);
router.patch('/admin/withdrawal/:id', admin, resolveWithdrawal);
router.get('/admin/settings', admin, getAdminSettings);
router.put('/admin/settings', admin, updateSettings);

module.exports = router;
