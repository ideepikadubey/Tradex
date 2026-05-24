const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Setting = require('../models/Setting');
const TransactionService = require('../services/transactionService');
const { protect, admin } = require('../middleware/authMiddleware');

const getRankFromVolume = (volume) => {
  if (volume >= 5000) return { name: 'Platinum', bonus: 20 };
  if (volume >= 3500) return { name: 'Diamond', bonus: 15 };
  if (volume >= 2500) return { name: 'Gold', bonus: 10 };
  if (volume >= 1500) return { name: 'Silver', bonus: 5 };
  if (volume >= 500) return { name: 'Bronze', bonus: 2 };
  return { name: 'None', bonus: 0 };
};

const triggerRankCheck = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.referredBy) return;

  const referrer = await User.findOne({ email: user.referredBy });
  if (!referrer) return;

  let currentTeamVolume = 0;
  const referredUsers = await User.find({ referredBy: referrer.email });
  for (const rUser of referredUsers) {
    const rBalances = await TransactionService.getUserBalances(rUser._id, false);
    currentTeamVolume += rBalances.principal + rBalances.boosterPrincipal;
  }

  const newRank = getRankFromVolume(currentTeamVolume);

  const lastRankTx = await Transaction.findOne({
    user: referrer._id,
    type: { $in: ['RANK_UPGRADE', 'RANK_DOWNGRADE'] },
    status: 'APPROVED'
  }).sort({ createdAt: -1 });

  const currentRankName = lastRankTx && lastRankTx.metadata && lastRankTx.metadata.rank ? lastRankTx.metadata.rank : 'None';
  
  const rankLevels = { 'None': 0, 'Bronze': 1, 'Silver': 2, 'Gold': 3, 'Diamond': 4, 'Platinum': 5 };
  const oldLevel = rankLevels[currentRankName] || 0;
  const newLevel = rankLevels[newRank.name] || 0;

  if (newLevel > oldLevel) {
    await Transaction.create({
      user: referrer._id,
      type: 'RANK_UPGRADE',
      amount: 0,
      status: 'APPROVED',
      metadata: { rank: newRank.name, dailyBonus: newRank.bonus, notes: `Team volume reached ${currentTeamVolume}` }
    });
  } else if (newLevel < oldLevel) {
    await Transaction.create({
      user: referrer._id,
      type: 'RANK_DOWNGRADE',
      amount: 0,
      status: 'APPROVED',
      metadata: { rank: newRank.name, dailyBonus: newRank.bonus, notes: `Team volume dropped to ${currentTeamVolume}` }
    });
  }
};

const getAdminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    
    // Total investments (APPROVED DEPOSIT / BOOSTER_DEPOSIT)
    const investments = await Transaction.aggregate([
      { $match: { type: { $in: ['DEPOSIT', 'BOOSTER_DEPOSIT'] }, status: 'APPROVED' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalInvestments = investments.length > 0 ? investments[0].total : 0;

    // Total withdrawals (APPROVED WITHDRAWAL / EARNING_WITHDRAWAL / BOOSTER_WITHDRAWAL)
    const withdrawals = await Transaction.aggregate([
      { $match: { type: { $in: ['WITHDRAWAL', 'EARNING_WITHDRAWAL', 'BOOSTER_WITHDRAWAL'] }, status: 'APPROVED' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalWithdrawals = withdrawals.length > 0 ? withdrawals[0].total : 0;

    // Pending withdrawal count
    const withdrawalPending = await Transaction.countDocuments({ 
      type: { $in: ['WITHDRAWAL', 'EARNING_WITHDRAWAL', 'BOOSTER_WITHDRAWAL', 'MOVE_BOOSTER_EARNING'] }, 
      status: 'PENDING' 
    });
    
    // Pending deposit count
    const depositPending = await Transaction.countDocuments({ 
      type: { $in: ['DEPOSIT', 'BOOSTER_DEPOSIT'] }, 
      status: 'PENDING' 
    });

    res.json({
       totalUsers,
       totalInvestments,
       totalWithdrawals,
       withdrawalPending,
       depositPending
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllTransactions = async (req, res) => {
  try {
    const { email } = req.query;
    let query = {};
    if (email) {
      const users = await User.find({ email: { $regex: email, $options: 'i' } });
      if (users.length === 0) {
        return res.json([]); // Return empty if email not found
      }
      query.user = { $in: users.map(u => u._id) };
    }
    const page = parseInt(req.query.page) || 1;
    const limit = 25;
    const skip = (page - 1) * limit;

    const transactions = await Transaction.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllUsersDetails = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 25;
    const skip = (page - 1) * limit;

    const users = await User.find({}).skip(skip).limit(limit);
    
    const usersDetails = await Promise.all(users.map(async (user) => {
      // Base user balances
      const balances = await TransactionService.getUserBalances(user._id, false);
      const userInvestment = balances.principal + balances.boosterPrincipal;

      // Find referred users
      const referredUsers = await User.find({ referredBy: user.email });
      
      const referrals = await Promise.all(referredUsers.map(async (rUser) => {
        const rBalances = await TransactionService.getUserBalances(rUser._id, false);
        return {
          name: rUser.name,
          email: rUser.email,
          investmentAmount: rBalances.principal + rBalances.boosterPrincipal
        };
      }));

      return {
        _id: user._id,
        name: user.name,
        email: user.email,
        investmentAmount: userInvestment,
        referrals: referrals
      };
    }));

    res.json(usersDetails);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPendingDeposits = async (req, res) => {
  try {
    const transactions = await Transaction.find({ type: { $in: ['DEPOSIT', 'BOOSTER_DEPOSIT'] }, status: 'PENDING' }).populate('user', 'name email');
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const setAdminWallet = async (req, res) => {
  const { walletAddress, network } = req.body;
  if (!walletAddress) return res.status(400).json({ message: 'Wallet address required' });

  try {
    const setting = await Setting.findOneAndUpdate(
      { key: 'adminWalletAddress' },
      { value: walletAddress },
      { new: true, upsert: true }
    );
    
    let networkValue = null;
    if (network !== undefined) {
      const networkSetting = await Setting.findOneAndUpdate(
        { key: 'adminWalletNetwork' },
        { value: network },
        { new: true, upsert: true }
      );
      networkValue = networkSetting.value;
    }

    res.json({ 
      message: 'Admin wallet address updated successfully', 
      adminWalletAddress: setting.value,
      network: networkValue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const approveDeposit = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, status: 'PENDING' },
      { $set: { status: 'APPROVED' } },
      { new: true }
    ).populate('user');

    if (!transaction || !['DEPOSIT', 'BOOSTER_DEPOSIT'].includes(transaction.type)) {
      return res.status(404).json({ message: 'Pending deposit not found or already processed' });
    }

    if (!transaction.metadata || !transaction.metadata.screenshotUrl) {
      // Rollback to pending if screenshot missing
      transaction.status = 'PENDING';
      await transaction.save();
      return res.status(400).json({ message: 'Cannot approve deposit until user uploads screenshot' });
    }

    // Trigger dynamic team rank bonuses computation
    await triggerRankCheck(transaction.user._id);

    // 10% Referral Bonus only for standard DEPOSIT
    if (transaction.type === 'DEPOSIT' && transaction.user && transaction.user.referredBy) {
      const referrer = await User.findOne({ email: transaction.user.referredBy });
      if (referrer) {
        const bonusAmount = transaction.amount * 0.10;
        await Transaction.create({
          user: referrer._id,
          type: 'REFERRAL_BONUS',
          amount: bonusAmount,
          status: 'APPROVED',
          metadata: { relatedUserId: transaction.user._id, notes: `10% referral bonus for deposit of ${transaction.amount}` }
        });
      }
    }

    res.json({ message: 'Deposit approved successfully', transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const rejectDeposit = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, status: 'PENDING' },
      { $set: { status: 'REJECTED' } },
      { new: true }
    );

    if (!transaction || !['DEPOSIT', 'BOOSTER_DEPOSIT'].includes(transaction.type)) {
      return res.status(404).json({ message: 'Pending deposit not found or already processed' });
    }

    res.json({ message: 'Deposit rejected successfully', transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPendingWithdrawals = async (req, res) => {
  try {
    const conditions = { type: { $in: ['WITHDRAWAL', 'EARNING_WITHDRAWAL', 'BOOSTER_WITHDRAWAL', 'MOVE_BOOSTER_EARNING'] }, status: 'PENDING' };
    const transactions = await Transaction.find(conditions).populate('user', 'name email');
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const approveWithdrawal = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, status: 'PENDING' },
      { $set: { status: 'APPROVED' } },
      { new: true }
    );

    if (!transaction || !['WITHDRAWAL', 'EARNING_WITHDRAWAL', 'BOOSTER_WITHDRAWAL', 'MOVE_BOOSTER_EARNING'].includes(transaction.type)) {
      return res.status(404).json({ message: 'Pending withdrawal not found or already processed' });
    }

    if (transaction.type === 'WITHDRAWAL' || transaction.type === 'BOOSTER_WITHDRAWAL') {
      await triggerRankCheck(transaction.user);
    }

    // If booster withdrawal broke the booster balance, move the remaining logic
    if (transaction.type === 'BOOSTER_WITHDRAWAL' && transaction.metadata && transaction.metadata.breaksBooster) {
      const moveAmount = transaction.metadata.remainingBoosterToMove;
      if (moveAmount) {
        await Transaction.create({
          user: transaction.user,
          type: 'MOVE_BOOSTER_PRINCIPAL',
          amount: moveAmount,
          status: 'APPROVED',
          metadata: { relatedWithdrawalId: transaction._id, notes: 'Booster broke, returning remainder to earnings.' }
        });
      }
    }

    // Also record the fee transaction
    if (transaction.metadata && transaction.metadata.feeAmount) {
      await Transaction.create({
        user: transaction.user,
        type: 'WITHDRAWAL_FEE',
        amount: transaction.metadata.feeAmount,
        status: 'APPROVED',
        metadata: { relatedWithdrawalId: transaction._id }
      });
    }

    res.json({ message: 'Withdrawal approved successfully', transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const rejectWithdrawal = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, status: 'PENDING' },
      { $set: { status: 'REJECTED' } },
      { new: true }
    );

    if (!transaction || !['WITHDRAWAL', 'EARNING_WITHDRAWAL', 'BOOSTER_WITHDRAWAL', 'MOVE_BOOSTER_EARNING'].includes(transaction.type)) {
      return res.status(404).json({ message: 'Pending withdrawal not found or already processed' });
    }

    res.json({ message: 'Withdrawal rejected successfully', transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


router.get('/dashboard', protect, admin, getAdminDashboard);
router.get('/users', protect, admin, getAllUsersDetails);
router.get('/transactions', protect, admin, getAllTransactions);
router.get('/deposits', protect, admin, getPendingDeposits);
router.put('/settings/wallet', protect, admin, setAdminWallet);
router.put('/deposits/:id/approve', protect, admin, approveDeposit);
router.put('/deposits/:id/reject', protect, admin, rejectDeposit);
router.get('/withdrawals', protect, admin, getPendingWithdrawals);
router.put('/withdrawals/:id/approve', protect, admin, approveWithdrawal);
router.put('/withdrawals/:id/reject', protect, admin, rejectWithdrawal);

module.exports = router;
