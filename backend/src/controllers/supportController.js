const SupportQuery = require('../models/SupportQuery');
const { sendSupportNotificationEmail } = require('../services/emailService');

const submitQuery = async (req, res) => {
  const { name, email, query } = req.body;

  if (!name || !email || !query) {
    return res.status(400).json({ message: 'Please provide name, email, and query' });
  }

  try {
    // Save to database
    const supportQuery = await SupportQuery.create({
      name,
      email,
      query,
    });

    // Send email notification
    await sendSupportNotificationEmail(name, email, query);

    res.status(201).json({
      message: 'Support query submitted successfully',
      queryId: supportQuery._id,
    });
  } catch (error) {
    console.error('Submit Support Query Error:', error);
    res.status(500).json({ message: 'Failed to submit query, please try again later.' });
  }
};

module.exports = { submitQuery };
