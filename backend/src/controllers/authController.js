const User = require('../models/User');
const Transaction = require('../models/Transaction');
const jwt = require('jsonwebtoken');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/emailService');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '30d',
  });
};

const registerUser = async (req, res) => {
  const { name, email, contactNumber, password, referredBy } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Generate unique 6-digit UID
    let uid;
    let uidExists = true;
    while (uidExists) {
      uid = Math.floor(100000 + Math.random() * 900000);
      const existingUserWithUid = await User.findOne({ uid });
      if (!existingUserWithUid) {
        uidExists = false;
      }
    }

    const user = await User.create({
      name,
      email,
      contactNumber,
      password,
      referredBy: referredBy || null,
      verificationCode,
      isVerified: false,
      uid
    });

    if (user) {
      // Send Real Verification Email
      console.log(`[EMAIL DISPATCH] Initiating email to ${email}`);
      const emailSent = await sendVerificationEmail(email, verificationCode);
      
      if (!emailSent) {
         // Fallback logging if SMTP is not configured
         console.log(`[EMAIL FALLBACK] Could not send email. Verification code for ${email} is: ${verificationCode}`);
      }

      res.status(201).json({
        message: 'User registered. Please verify your email to log in.',
        email: user.email
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      if (!user.isVerified) {
        return res.status(403).json({ message: 'Email not verified. Please verify your email first.' });
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        contactNumber: user.contactNumber,
        isAdmin: user.isAdmin,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verifyEmail = async (req, res) => {
  const { email, code } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.isVerified) {
      return res.status(400).json({ message: 'User already verified' });
    }
    if (user.verificationCode !== code) {
      return res.status(400).json({ message: 'Invalid verification code' });
    }

    user.isVerified = true;
    user.verificationCode = null;
    await user.save();

    res.json({ message: 'Email verified successfully. You can now log in.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 10); // 10 minutes expiry

    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpiry = expiry;
    await user.save();

    console.log(`[EMAIL DISPATCH] Initiating password reset email to ${email}`);
    const emailSent = await sendPasswordResetEmail(email, otp);

    if (!emailSent) {
      console.log(`[EMAIL FALLBACK] Could not send email. Reset OTP for ${email} is: ${otp}`);
    }

    res.json({ message: 'Password reset OTP sent to your email.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.resetPasswordOTP || user.resetPasswordOTP !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (new Date() > user.resetPasswordOTPExpiry) {
      return res.status(400).json({ message: 'OTP has expired' });
    }

    user.password = newPassword; // Mongoose middleware will hash it
    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpiry = null;
    await user.save();

    res.json({ message: 'Password reset successfully. You can now log in.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, verifyEmail, forgotPassword, resetPassword };
