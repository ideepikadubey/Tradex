const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const TransactionService = require('../services/transactionService');
const { protect } = require('../middleware/authMiddleware');

/**
 * User requests a withdrawal
 */
const requestWithdrawal = async (req, res) => {
  const { amount, walletAddress, network, withdrawType } = req.body;
  // withdrawType can be 'PRINCIPAL', 'EARNINGS', 'BOOSTER_PRINCIPAL', 'BOOSTER_EARNINGS'

  const amountNum = parseFloat(amount);
  if (!amountNum || amountNum <= 0) {
    return res.status(400).json({ message: 'Invalid amount' });
  }
  if (!walletAddress) {
    return res.status(400).json({ message: 'Wallet address required' });
  }
  if (!['PRINCIPAL', 'EARNINGS', 'BOOSTER_PRINCIPAL', 'BOOSTER_EARNINGS'].includes(withdrawType)) {
    return res.status(400).json({ message: 'Invalid withdrawType' });
  }

  try {
    // 1. Concurrent withdrawal check
    const existingWithdrawal = await Transaction.findOne({
      user: req.user._id,
      status: { $in: ['PENDING', 'VERIFYING'] },
      type: { $in: ['WITHDRAWAL', 'EARNING_WITHDRAWAL', 'BOOSTER_WITHDRAWAL', 'MOVE_BOOSTER_EARNING'] }
    });
    
    if (existingWithdrawal) {
      return res.status(400).json({ message: 'You already have a withdrawal in progress. Wait for it to be completed.' });
    }

    const balances = await TransactionService.getUserBalances(req.user._id);
    let extraMetadata = {};

    // 2. Minimum withdrawal rule
    const minWithdrawal = (balances.principal + balances.boosterPrincipal) * 0.5;
    if (amountNum < minWithdrawal) {
      return res.status(400).json({ message: `Minimum withdrawal amount is 50% of your total invested capital ($${minWithdrawal}).` });
    }

    if (withdrawType === 'PRINCIPAL') {
      const deposits = await Transaction.find({ user: req.user._id, type: 'DEPOSIT', status: 'APPROVED' }).sort({ createdAt: 1 });
      if (deposits.length === 0) {
        return res.status(400).json({ message: 'No active deposits found' });
      }
      const oldestDeposit = deposits[0];
      const hoursSinceDeposit = (Date.now() - new Date(oldestDeposit.createdAt).getTime()) / (1000 * 60 * 60);

      if (hoursSinceDeposit < 24) {
        return res.status(400).json({ message: 'Cannot withdraw principal until 24 hours after first deposit' });
      }
      
      const maxWithdrawal = balances.principal * 0.5;
      if (amountNum > maxWithdrawal) {
        // Fallback logic, shouldn't hit due to exact min above, but kept
        return res.status(400).json({ message: `Cannot withdraw more than 50% of principal. Limit is ${maxWithdrawal}` });
      }
    } else if (withdrawType === 'EARNINGS') {
      if (amountNum > balances.earnings) {
        return res.status(400).json({ message: `Insufficient earnings balance. Available: ${balances.earnings}` });
      }
    } else if (withdrawType === 'BOOSTER_PRINCIPAL') {
      const boosterDeposits = await Transaction.find({ user: req.user._id, type: 'BOOSTER_DEPOSIT', status: 'APPROVED' }).sort({ createdAt: 1 });
      if (boosterDeposits.length === 0) {
        return res.status(400).json({ message: 'No active booster deposits found' });
      }
      const daysSinceBoosterDeposit = (Date.now() - new Date(boosterDeposits[0].createdAt).getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceBoosterDeposit < 30) {
        return res.status(400).json({ message: 'Cannot withdraw Booster ID balance until 30 days after investment.' });
      }

      if (amountNum > balances.boosterPrincipal) {
        return res.status(400).json({ message: `Insufficient booster principal. Available: ${balances.boosterPrincipal}` });
      }
      const remaining = balances.boosterPrincipal - amountNum;
      if (remaining > 0 && remaining < 350) {
         extraMetadata = { breaksBooster: true, remainingBoosterToMove: remaining };
      }
    } else if (withdrawType === 'BOOSTER_EARNINGS') {
      if (amountNum < 100) {
         return res.status(400).json({ message: 'Minimum withdrawal for booster earnings is $100.' });
      }
      if (amountNum > balances.boosterEarnings) {
         return res.status(400).json({ message: `Insufficient booster earnings. Available: ${balances.boosterEarnings}` });
      }
      
      const lastBoosterEarnings = await Transaction.find({ user: req.user._id, type: 'MOVE_BOOSTER_EARNING' }).sort({ createdAt: -1 }).limit(1);
      if (lastBoosterEarnings.length > 0) {
        const daysSinceLastClaim = (Date.now() - new Date(lastBoosterEarnings[0].createdAt).getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceLastClaim < 7) {
          return res.status(400).json({ message: 'You can only claim Booster ID earnings once every 7 days.' });
        }
      }
    }

    const feeAmount = amountNum * 0.07;
    const netPayout = amountNum - feeAmount;

    let transactionType = 'EARNING_WITHDRAWAL';
    if (withdrawType === 'PRINCIPAL') transactionType = 'WITHDRAWAL';
    else if (withdrawType === 'BOOSTER_PRINCIPAL') transactionType = 'BOOSTER_WITHDRAWAL';
    else if (withdrawType === 'BOOSTER_EARNINGS') transactionType = 'MOVE_BOOSTER_EARNING';

    // Create a Pending Withdrawal
    const transaction = await Transaction.create({
      user: req.user._id,
      type: transactionType,
      amount: amountNum,
      status: 'PENDING',
      metadata: {
        walletAddress,
        network,
        feeAmount,
        netPayout,
        notes: `User requested ${amountNum}, fee is ${feeAmount}, payout is ${netPayout}`,
        ...extraMetadata
      }
    });

    res.status(201).json({
      message: 'Withdrawal request submitted',
      feeDeducted: feeAmount,
      youGet: netPayout,
      transaction
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

router.post('/request', protect, requestWithdrawal);

module.exports = router;
