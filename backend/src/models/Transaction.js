const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    required: true,
    enum: [
      'DEPOSIT', // Add principal
      'WITHDRAWAL', // Reduce principal (if withdrawal is from principal)
      'EARNING_WITHDRAWAL', // Reduce earnings (if user withdraws earnings)
      'DAILY_EARNING', // Add earnings
      'REFERRAL_DAILY_EARNING', // Add earnings
      'SIGNUP_BONUS', // Add earnings
      'REFERRAL_BONUS', // Add earnings
      'WITHDRAWAL_FEE', // Reduce from requested withdrawal amount
      'BOOSTER_DEPOSIT',
      'BOOSTER_WITHDRAWAL',
      'BOOSTER_EARNING',
      'MOVE_BOOSTER_EARNING',
      'MOVE_BOOSTER_PRINCIPAL',
      'RANK_UPGRADE',
      'RANK_DOWNGRADE'
    ]
  },
  amount: { type: Number, required: true },
  status: {
    type: String,
    required: true,
    enum: ['PENDING', 'VERIFYING', 'APPROVED', 'COMPLETED', 'REJECTED']
  },
  metadata: {
    screenshotUrl: String,
    walletAddress: String,
    platform: String,
    planAmount: Number,
    relatedUserId: mongoose.Schema.Types.ObjectId,
    relatedWithdrawalId: mongoose.Schema.Types.ObjectId,
    notes: String,
    rank: String,
    dailyBonus: Number,
    breaksBooster: Boolean,
    remainingBoosterToMove: Number,
    feeAmount: Number
  }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
