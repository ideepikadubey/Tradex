const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');

// Configure Local File Storage for Screenshots
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5000000 }, // 5MB Limit
  fileFilter: function(req, file, cb) {
    const filetypes = /jpg|jpeg|png/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb('Images Only!');
    }
  }
});

/**
 * Step 1: User submits an investment with amount and screenshot in one go.
 * Expects: amount (50, 100, 200, 350, 500, 1000) and screenshot file
 */
const submitInvestment = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Payment screenshot is required.' });
  }

  const { amount } = req.body;
  const planAmount = parseInt(amount);
  const validAmounts = [50, 100, 200, 350, 500, 1000, 2500, 5000];

  if (!validAmounts.includes(planAmount)) {
    return res.status(400).json({ message: 'Invalid investment amount. Must be 50, 100, 200, 350, 500, 1000, 2500, or 5000.' });
  }

  try {
    const transactionType = planAmount === 350 ? 'BOOSTER_DEPOSIT' : 'DEPOSIT';
    const screenshotUrl = `/uploads/${req.file.filename}`;

    const transaction = await Transaction.create({
      user: req.user._id,
      type: transactionType,
      amount: planAmount,
      status: 'PENDING',
      metadata: {
        planAmount,
        screenshotUrl
      }
    });

    res.status(201).json({
      message: 'Investment submitted successfully. Awaiting admin verification.',
      transaction
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

router.post('/submit', protect, upload.single('screenshot'), submitInvestment);

module.exports = router;
