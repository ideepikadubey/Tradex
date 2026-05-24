const nodemailer = require('nodemailer');

const sendVerificationEmail = async (email, verificationCode) => {
  // Configured correctly using .env configurations
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS, // App Password for Gmail
    },
  });

  const mailOptions = {
    from: `"TradeX Admin" <${process.env.SMTP_USER || 'tradexofficial74@gmail.com'}>`, // sender address
    to: email, // list of receivers
    subject: 'TradeX Platform - Email Verification', // Subject line
    text: `Your verification code is: ${verificationCode}`, // plain text body
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2>Welcome to TradeX</h2>
        <p>Thank you for registering. Please use the verification code below to complete your sign-up process:</p>
        <h3 style="color: #007bff; font-weight: bold; font-family: monospace; letter-spacing: 2px;">${verificationCode}</h3>
        <p>If you did not request this, please ignore this email.</p>
        <p>Best regards,<br>The TradeX Team</p>
      </div>
    `, // html body
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL DISPATCH] Verification email sent to ${email} (Message ID: ${info.messageId})`);
    return true;
  } catch (error) {
    console.error(`[EMAIL DISPATCH ERROR] Failed to send to ${email}:`, error);
    return false;
  }
};

const sendPasswordResetEmail = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"TradeX Admin" <${process.env.SMTP_USER || 'tradexofficial74@gmail.com'}>`,
    to: email,
    subject: 'TradeX Platform - Password Reset OTP',
    text: `Your password reset OTP is: ${otp}`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2>TradeX Password Reset</h2>
        <p>You requested a password reset. Please use the OTP below to reset your password. This OTP is valid for 10 minutes.</p>
        <h3 style="color: #d9534f; font-weight: bold; font-family: monospace; letter-spacing: 2px;">${otp}</h3>
        <p>If you did not request this, please ignore this email and secure your account.</p>
        <p>Best regards,<br>The TradeX Team</p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL DISPATCH] Password reset email sent to ${email} (Message ID: ${info.messageId})`);
    return true;
  } catch (error) {
    console.error(`[EMAIL DISPATCH ERROR] Failed to send reset email to ${email}:`, error);
    return false;
  }
};

const sendSupportNotificationEmail = async (name, email, query) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"TradeX Support System" <${process.env.SMTP_USER || 'tradexofficial74@gmail.com'}>`,
    to: 'tradexofficial74@gmail.com',
    subject: `New Support Query from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nQuery: ${query}`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #007bff;">New Support Query Received</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <div style="background: #f4f4f4; padding: 15px; border-left: 5px solid #007bff; margin: 20px 0;">
          <p style="margin: 0; white-space: pre-wrap;">${query}</p>
        </div>
        <p>Please reply directly to <strong>${email}</strong>.</p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL DISPATCH] Support notification sent to Tradexofficial74@gmail.com (Message ID: ${info.messageId})`);
    return true;
  } catch (error) {
    console.error(`[EMAIL DISPATCH ERROR] Failed to send support notification:`, error);
    return false;
  }
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendSupportNotificationEmail };
