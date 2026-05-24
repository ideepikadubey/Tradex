const express = require('express');
const router = express.Router();
const { getUserProfile, getUserTransactions, claimDailyEarnings, getUserHome, getUserProfileDetails, updateUserProfile, changePassword, getAdminWallet } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.get('/profile-details', protect, getUserProfileDetails);
router.put('/change-password', protect, changePassword);
router.get('/home', protect, getUserHome);
router.get('/transactions', protect, getUserTransactions);
router.post('/scratch-card', protect, claimDailyEarnings);
router.get('/admin-wallet', protect, getAdminWallet);

module.exports = router;
