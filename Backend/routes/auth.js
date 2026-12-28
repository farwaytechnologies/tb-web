const { registration, owner, user, roles, admin } = require('../middleware/access');
const express = require('express');
const router = express.Router();
const {
  register, login, updateUser, updateSettings,
  changePassword, deleteAccount, getAllUsers,
  updateBankDetails, getBankDetails,
  banUser, unbanUser,
  forgotPassword, resetPassword,
  createReferralAccount,
} = require('../controllers/authController');
const { authLimiter } = require('../middleware/security');

// Public (rate limited)
router.post('/register', authLimiter, registration, register);
router.post('/login',    authLimiter, login);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password',  authLimiter, resetPassword);

// Profile
router.put('/update/:id', owner('id'), updateUser);
router.put('/settings/:id', owner('id'), updateSettings);
router.post('/change-password', user, changePassword);
router.delete('/delete/:id', owner('id'), deleteAccount);

// Admin
router.get('/users', roles('admin', 'sales_executive'), getAllUsers);
router.post('/create-referral-account', admin, createReferralAccount);

// Bank details (tutors)
router.get('/bank/:id', owner('id'), getBankDetails);
router.put('/bank/:id', owner('id'), updateBankDetails);

// Ban / Unban
router.put('/ban/:id', admin, banUser);
router.put('/unban/:id', admin, unbanUser);

module.exports = router;
