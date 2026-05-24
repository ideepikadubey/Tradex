const TransactionService = require('../services/transactionService');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Setting = require('../models/Setting');

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const balances = await TransactionService.getUserBalances(req.user._id);

    // Award points logic moved to specific actions, 
    // removing the old 2 referrals logic here.

    // Fetch team details
    const referredUsers = await User.find({ referredBy: user.email }).select('name email createdAt');
    
    const team = await Promise.all(referredUsers.map(async (rUser) => {
      const rBalances = await TransactionService.getUserBalances(rUser._id, false);
      return {
        name: rUser.name,
        email: rUser.email,
        joinedAt: rUser.createdAt,
        investmentAmount: rBalances.principal + rBalances.boosterPrincipal
      };
    }));

    res.json({
      ...user.toObject(),
      balances,
      team
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserTransactions = async (req, res) => {
  try {
    const validTypes = ['DEPOSIT', 'WITHDRAWAL', 'BOOSTER_DEPOSIT', 'BOOSTER_WITHDRAWAL', 'EARNING_WITHDRAWAL'];
    const transactions = await Transaction.find({ 
      user: req.user._id,
      type: { $in: validTypes }
    }).sort({ createdAt: -1 });
    
    const formattedTransactions = transactions.map(tx => {
      let isDeduction = false;
      // Define which transaction types are considered deductions
      const deductTypes = ['WITHDRAWAL', 'EARNING_WITHDRAWAL', 'BOOSTER_WITHDRAWAL', 'WITHDRAWAL_FEE'];
      
      if (deductTypes.includes(tx.type)) {
        isDeduction = true;
      }

      const amt = Number(tx.amount) || 0;
      let formattedAmount = isDeduction ? `-${amt}` : `+${amt}`;

      return {
        _id: tx._id,
        transactionDate: tx.createdAt,
        transactionType: tx.type,
        amount: formattedAmount,
        status: tx.status,
        metadata: tx.metadata
      };
    });

    res.json(formattedTransactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const claimDailyEarnings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const balances = await TransactionService.getUserBalances(user._id);
    
    let standardEarningsPerDay = 0;
    if (balances.principal > 0) {
      const rate = balances.principal >= 500 ? 0.016 : 0.015;
      standardEarningsPerDay = balances.principal * rate;
    }

    const claimableDollars = Number(standardEarningsPerDay.toFixed(2));
    if (claimableDollars <= 0) {
      return res.status(400).json({ message: 'No daily earnings available to claim today. Try again tomorrow!' });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0,0,0,0);
    
    if (user.lastScratchedAt && user.lastScratchedAt >= startOfDay) {
       return res.status(400).json({ message: 'You have already scratched your card today!' });
    }

    // Create a transaction for DAILY_EARNING
    await Transaction.create({
      user: user._id,
      type: 'DAILY_EARNING',
      amount: claimableDollars,
      status: 'APPROVED',
      metadata: {
        notes: `Claimed daily earnings via Scratch Card on ${new Date().toISOString()}`
      }
    });

    const yesterday = new Date(startOfDay);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Check if scratched yesterday to maintain streak
    if (user.lastScratchedAt && user.lastScratchedAt >= yesterday && user.lastScratchedAt < startOfDay) {
      user.consecutiveScratches += 1;
    } else {
      user.consecutiveScratches = 1; // reset streak
    }

    user.lastScratchedAt = new Date();
    
    // Check for 10-day streak point reward
    if (user.consecutiveScratches >= 10 && !user.hasClaimedTenScratchesPoints) {
      user.points = (user.points || 0) + 10;
      user.hasClaimedTenScratchesPoints = true;
    }

    await user.save();

    res.json({ message: `Successfully claimed $${claimableDollars} for today!` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserHome = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const balances = await TransactionService.getUserBalances(req.user._id);

    // standardEarnings (per day)
    let standardEarningsPerDay = 0;
    if (balances.principal > 0) {
      const rate = balances.principal >= 500 ? 0.016 : 0.015;
      standardEarningsPerDay = balances.principal * rate;
    }

    // total standard earning
    const totalStandardEarnings = balances.breakdown.dailyEarnings;

    // jackpot booster per day
    let jackpotBoosterPerDay = 0;
    if (balances.boosterPrincipal >= 350) {
      jackpotBoosterPerDay = 10;
    }

    // total jackpot booster till today
    const totalJackpotBooster = balances.boosterEarnings;

    // team referral
    const teamReferralTotal = balances.breakdown.referralEarnings;

    // rank bonus
    const rankBonusTotal = balances.breakdown.rankEarnings;

    // wallet balance (only includes claimed earnings)
    const walletBalance = balances.earnings + balances.boosterEarnings;

    // locked balance
    const lockedBalance = balances.principal + balances.boosterPrincipal;

    const startOfDay = new Date();
    startOfDay.setHours(0,0,0,0);
    const hasScratchedToday = user.lastScratchedAt && user.lastScratchedAt >= startOfDay;
    const claimableEarnings = hasScratchedToday ? 0 : standardEarningsPerDay;

    // Evaluate points
    let pointsUpdated = false;
    
    // 1. First Deposit (10 Pts)
    if ((balances.principal + balances.boosterPrincipal > 0) && !user.hasClaimedFirstDepositPoints) {
      user.points = (user.points || 0) + 10;
      user.hasClaimedFirstDepositPoints = true;
      pointsUpdated = true;
    }

    // 2. Booster Investment (10 Pts)
    if (balances.boosterPrincipal > 0 && !user.hasClaimedBoosterPoints) {
      user.points = (user.points || 0) + 10;
      user.hasClaimedBoosterPoints = true;
      pointsUpdated = true;
    }

    // 3. 10 Days Continuous Scratch (Already handled in claim route, just expose flag)

    // Remove Two Referrals, First Withdrawal, Bronze Rank points to match new rules exactly
    // (If user wants them removed completely, we just don't award them anymore)

    if (pointsUpdated) {
      await user.save();
    }

    res.json({
      standardEarningsPerDay: Number(standardEarningsPerDay.toFixed(2)),
      totalStandardEarnings: Number(totalStandardEarnings.toFixed(2)),
      jackpotBoosterPerDay: Number(jackpotBoosterPerDay.toFixed(2)),
      totalJackpotBooster: Number(totalJackpotBooster.toFixed(2)),
      teamReferralTotal: Number(teamReferralTotal.toFixed(2)),
      rankBonusTotal: Number(rankBonusTotal.toFixed(2)),
      walletBalance: Number(walletBalance.toFixed(2)),
      lockedBalance: Number(lockedBalance.toFixed(2)),
      claimableEarnings: Number(claimableEarnings.toFixed(2)),
      points: user.points || 0,
      pointStatus: {
        firstDeposit: user.hasClaimedFirstDepositPoints,
        twoReferrals: user.hasClaimedTwoReferralsPoints,
        firstWithdrawal: user.hasClaimedFirstWithdrawalPoints,
        bronzeRank: user.hasClaimedBronzeRankPoints
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserProfileDetails = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const balances = await TransactionService.getUserBalances(req.user._id, true);

    // Determine user's investment start date
    const firstInvestment = await Transaction.findOne({
      user: req.user._id,
      type: { $in: ['DEPOSIT', 'BOOSTER_DEPOSIT'] },
      status: 'APPROVED'
    }).sort({ createdAt: 1 });

    const investmentStartDate = firstInvestment ? firstInvestment.createdAt : null;
    const investmentAmount = balances.principal + balances.boosterPrincipal;

    // Fetch direct referrals
    const referredUsers = await User.find({ referredBy: user.email }).select('name email createdAt defaultWalletAddress');
    
    const maskEmail = (email) => {
      if (!email) return '';
      const [local, domain] = email.split('@');
      if (!domain) return email;
      if (local.length <= 2) return `${local[0]}***@${domain}`;
      return `${local.substring(0, 2)}***${local.substring(local.length - 1)}@${domain}`;
    };

    const directReferrals = await Promise.all(referredUsers.map(async (rUser) => {
      const rBalances = await TransactionService.getUserBalances(rUser._id, false);
      const rFirstInvestment = await Transaction.findOne({
        user: rUser._id,
        type: { $in: ['DEPOSIT', 'BOOSTER_DEPOSIT'] },
        status: 'APPROVED'
      }).sort({ createdAt: 1 });

      return {
        name: rUser.name,
        email: maskEmail(rUser.email),
        investmentAmount: rBalances.principal + rBalances.boosterPrincipal,
        investmentStartDate: rFirstInvestment ? rFirstInvestment.createdAt : null
      };
    }));

    res.json({
      name: user.name,
      email: user.email,
      contact: user.contactNumber,
      defaultWalletAddress: user.defaultWalletAddress,
      defaultWalletNetwork: user.defaultWalletNetwork,
      uid: user.uid,
      isAdmin: user.isAdmin,
      rank: balances.breakdown.rank,
      totalMembers: balances.breakdown.teamSize,
      investmentStartDate,
      investmentAmount,
      directReferrals
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.body.defaultWalletAddress !== undefined) {
      user.defaultWalletAddress = req.body.defaultWalletAddress;
    }
    
    if (req.body.defaultWalletNetwork !== undefined) {
      user.defaultWalletNetwork = req.body.defaultWalletNetwork;
    }
    
    if (req.body.contactNumber !== undefined) {
      user.contactNumber = req.body.contactNumber;
    }

    await user.save();

    res.json({ 
      message: 'Profile updated successfully', 
      defaultWalletAddress: user.defaultWalletAddress,
      defaultWalletNetwork: user.defaultWalletNetwork
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide both current and new password' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid current password' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAdminWallet = async (req, res) => {
  try {
    const addressSetting = await Setting.findOne({ key: 'adminWalletAddress' });
    const networkSetting = await Setting.findOne({ key: 'adminWalletNetwork' });
    
    if (!addressSetting || !addressSetting.value) {
      return res.status(404).json({ message: 'Admin wallet address not found' });
    }
    
    res.json({ 
      adminWalletAddress: addressSetting.value,
      network: networkSetting ? networkSetting.value : null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUserProfile, getUserTransactions, claimDailyEarnings, getUserHome, getUserProfileDetails, updateUserProfile, changePassword, getAdminWallet };
