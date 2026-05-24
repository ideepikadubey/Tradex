const Transaction = require('../models/Transaction');
const User = require('../models/User');

/**
 * Service to dynamically calculate balances strictly from the transactions table.
 */
class TransactionService {
  /**
   * Fetch user balances from raw transaction logs.
   */
  static async getUserBalances(userId, includeTeamLevel = true) {
    const transactions = await Transaction.find({ 
      user: userId, 
      status: 'APPROVED'
      // Removing the $nin so we include DAILY_EARNING and BOOSTER_EARNING
    }).sort({ createdAt: 1 });

    let principalCents = 0;
    let earningsCents = 0;
    let referralEarningsCents = 0;
    let rankEarningsCents = 0;
    let dailyEarningsCents = 0;
    let totalWithdrawalsCents = 0;
    let totalBonusesCents = 0;
    
    let boosterPrincipalCents = 0;
    let boosterEarningsCents = 0;
    let boosterWithdrawalsCents = 0;

    let totalGeneratedCents = 0;
    let totalGeneratedBoosterCents = 0;
    let totalGeneratedRankCents = 0;

    let lastEventTime = null;
    let currentRankBonusCents = 0;

    transactions.forEach(tx => {
      const amountCents = Math.round((tx.amount || 0) * 100);

      // Stream earnings chronologically up to this transaction
      if (lastEventTime) {
        const elapsedDays = (new Date(tx.createdAt).getTime() - new Date(lastEventTime).getTime()) / (1000 * 60 * 60 * 24);
        if (elapsedDays > 0) {
          if (principalCents > 0) {
            let earningRate = principalCents >= 50000 ? 0.016 : 0.015;
            const generatedCents = Math.floor(principalCents * earningRate * elapsedDays);
            totalGeneratedCents += generatedCents;
          }
          if (boosterPrincipalCents >= 35000) {
            const generatedBoosterCents = Math.floor(1000 * elapsedDays); // 10.00 * 100 = 1000 cents
            totalGeneratedBoosterCents += generatedBoosterCents;
          }
          if (currentRankBonusCents > 0) {
             const generatedRankBonusCents = Math.floor(currentRankBonusCents * elapsedDays);
             totalGeneratedRankCents += generatedRankBonusCents;
          }
        }
      }
      lastEventTime = tx.createdAt;

      switch (tx.type) {
        case 'DEPOSIT':
          principalCents += amountCents;
          break;
        case 'WITHDRAWAL':
          principalCents -= amountCents;
          totalWithdrawalsCents += amountCents;
          break;
        case 'EARNING_WITHDRAWAL':
          earningsCents -= amountCents;
          totalWithdrawalsCents += amountCents;
          break;
        case 'REFERRAL_DAILY_EARNING':
        case 'REFERRAL_BONUS':
          earningsCents += amountCents;
          referralEarningsCents += amountCents;
          break;
        case 'SIGNUP_BONUS':
          earningsCents += amountCents;
          totalBonusesCents += amountCents;
          break;
        case 'BOOSTER_DEPOSIT':
          boosterPrincipalCents += amountCents;
          break;
        case 'BOOSTER_WITHDRAWAL':
          boosterPrincipalCents -= amountCents;
          totalWithdrawalsCents += amountCents;
          boosterWithdrawalsCents += amountCents;
          break;
        case 'MOVE_BOOSTER_EARNING':
          boosterEarningsCents -= amountCents;
          earningsCents += amountCents;
          break;
        case 'MOVE_BOOSTER_PRINCIPAL':
          boosterPrincipalCents -= amountCents;
          earningsCents += amountCents;
          break;
        case 'RANK_UPGRADE':
        case 'RANK_DOWNGRADE':
          if (tx.metadata && tx.metadata.dailyBonus !== undefined) {
             currentRankBonusCents = Math.round(tx.metadata.dailyBonus * 100);
          }
          break;
        case 'DAILY_EARNING':
        case 'BOOSTER_EARNING':
          earningsCents += amountCents;
          dailyEarningsCents += amountCents;
          break;
        case 'WITHDRAWAL_FEE': 
          // Handled externally in net payouts
          break;
      }
    });

    // Final stream of earnings from the last transaction until RIGHT NOW
    if (lastEventTime) {
      const elapsedDays = (Date.now() - new Date(lastEventTime).getTime()) / (1000 * 60 * 60 * 24);
      if (elapsedDays > 0) {
        if (principalCents > 0) {
          let earningRate = principalCents >= 50000 ? 0.016 : 0.015;
          const generatedCents = Math.floor(principalCents * earningRate * elapsedDays);
          totalGeneratedCents += generatedCents;
        }
        if (boosterPrincipalCents >= 35000) {
          const generatedBoosterCents = Math.floor(1000 * elapsedDays);
          totalGeneratedBoosterCents += generatedBoosterCents;
        }
        if (currentRankBonusCents > 0) {
           const generatedRankBonusCents = Math.floor(currentRankBonusCents * elapsedDays);
           totalGeneratedRankCents += generatedRankBonusCents;
        }
      }
    }

    // Unclaimed is what has been generated total minus what was claimed
    let unclaimedEarningsCents = Math.max(0, (totalGeneratedCents + totalGeneratedBoosterCents + totalGeneratedRankCents) - dailyEarningsCents);

    const isActive = principalCents >= 5000 || boosterPrincipalCents >= 35000;

    let rank = 'None';
    let teamSize = 0;
    let directReferralsCount = 0;

    if (includeTeamLevel) {
      // Helper function to recursively count team size and calculate total investment
      const getTeamStats = async (email) => {
        let activeDirectsCount = 0;
        let totalTeamInvestmentCents = 0;
        let size = 0;
        let queue = [{email: email, level: 0}];
        let visited = new Set([email]);

        while (queue.length > 0) {
          const {email: currentEmail, level} = queue.shift();
          const directs = await User.find({ referredBy: currentEmail }).select('_id email');
          for (const d of directs) {
            if (!visited.has(d.email)) {
              visited.add(d.email);
              size++;

              // Calculate this user's investment
              const txs = await Transaction.find({
                user: d._id,
                status: 'APPROVED',
                type: { $in: ['DEPOSIT', 'WITHDRAWAL', 'BOOSTER_DEPOSIT', 'BOOSTER_WITHDRAWAL', 'MOVE_BOOSTER_PRINCIPAL'] }
              });

              let principalCents = 0;
              let boosterPrincipalCents = 0;
              for (const tx of txs) {
                 const amountCents = Math.round((tx.amount || 0) * 100);
                 if (tx.type === 'DEPOSIT') principalCents += amountCents;
                 if (tx.type === 'WITHDRAWAL') principalCents -= amountCents;
                 if (tx.type === 'BOOSTER_DEPOSIT') boosterPrincipalCents += amountCents;
                 if (tx.type === 'BOOSTER_WITHDRAWAL') boosterPrincipalCents -= amountCents;
                 if (tx.type === 'MOVE_BOOSTER_PRINCIPAL') {
                     boosterPrincipalCents -= amountCents;
                 }
              }

              const userTotalInvestmentCents = Math.max(0, principalCents + boosterPrincipalCents);
              totalTeamInvestmentCents += userTotalInvestmentCents;

              if (level === 0 && userTotalInvestmentCents > 0) {
                  activeDirectsCount++;
              }

              queue.push({email: d.email, level: level + 1});
            }
          }
        }
        return { activeDirectsCount, totalTeamInvestmentCents, size };
      };

      const userDoc = await User.findById(userId);
      if (userDoc) {
        const stats = await getTeamStats(userDoc.email);
        teamSize = stats.size;
        directReferralsCount = stats.activeDirectsCount;
        
        const totalTeamInvestmentDollars = stats.totalTeamInvestmentCents / 100;

        if (directReferralsCount >= 25 && totalTeamInvestmentDollars >= 3500) rank = 'Diamond';
        else if (directReferralsCount >= 20 && totalTeamInvestmentDollars >= 2000) rank = 'Platinum';
        else if (directReferralsCount >= 15 && totalTeamInvestmentDollars >= 1500) rank = 'Gold';
        else if (directReferralsCount >= 10 && totalTeamInvestmentDollars >= 1000) rank = 'Silver';
        else if (directReferralsCount >= 5 && totalTeamInvestmentDollars >= 500) rank = 'Bronze';
      }
    }

    // Convert back from cents to standard floats (rounded to nearest 10th for display but kept internally exact below that due to dividing by 100)
    // Actually we just divide by 100.
    const toDollar = (cents) => Math.round(cents) / 100;

    return {
      principal: toDollar(principalCents),
      earnings: toDollar(earningsCents),
      boosterPrincipal: toDollar(boosterPrincipalCents),
      boosterEarnings: toDollar(boosterEarningsCents),
      totalBalance: toDollar(principalCents + earningsCents + boosterPrincipalCents + boosterEarningsCents),
      breakdown: {
        referralEarnings: toDollar(referralEarningsCents),
        rankEarnings: toDollar(rankEarningsCents),
        dailyEarnings: toDollar(dailyEarningsCents), 
        totalWithdrawals: toDollar(totalWithdrawalsCents),
        boosterWithdrawals: toDollar(boosterWithdrawalsCents),
        totalBonuses: toDollar(totalBonusesCents),
        teamSize,
        directReferralsCount,
        claimableEarnings: toDollar(unclaimedEarningsCents),
        rank
      },
      isActive
    };
  }
}

module.exports = TransactionService;
