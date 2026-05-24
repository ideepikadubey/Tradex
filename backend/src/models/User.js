const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  contactNumber: { type: String, required: true },
  password: { type: String, required: true },
  referredBy: { type: String, default: null }, // Email of the referrer
  isAdmin: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false },
  verificationCode: { type: String, default: null },
  points: { type: Number, default: 0 },
  hasClaimedFirstDepositPoints: { type: Boolean, default: false },
  hasClaimedFirstWithdrawalPoints: { type: Boolean, default: false },
  hasClaimedBronzeRankPoints: { type: Boolean, default: false },
  hasClaimedTwoReferralsPoints: { type: Boolean, default: false },
  hasClaimedTenScratchesPoints: { type: Boolean, default: false },
  hasClaimedBoosterPoints: { type: Boolean, default: false },
  lastScratchedAt: { type: Date, default: null },
  consecutiveScratches: { type: Number, default: 0 },
  uid: { type: Number, unique: true, sparse: true }, // Add sparse in case old docs don't have it
  resetPasswordOTP: { type: String, default: null },
  resetPasswordOTPExpiry: { type: Date, default: null },
  defaultWalletAddress: { type: String, default: null },
  defaultWalletNetwork: { type: String, default: null }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
