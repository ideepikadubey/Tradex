const mongoose = require('mongoose');
const User = require('./src/models/User');
const jwt = require('jsonwebtoken');

require('dotenv').config();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '30d',
  });
};

async function testAdminApis() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/investment_app');
  
  // 1. Create or Find Admin User
  let admin = await User.findOne({ email: 'admin_test@tradex.com' });
  if (!admin) {
    admin = await User.create({
      name: 'Test Admin',
      email: 'admin_test@tradex.com',
      contactNumber: '1234567890',
      password: 'password123', // Will be hashed by pre-save hook
      isAdmin: true,
      isVerified: true,
      uid: 999999
    });
  } else {
    admin.isAdmin = true;
    admin.isVerified = true;
    await admin.save();
  }

  const token = generateToken(admin._id);
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  const BASE_URL = 'http://localhost:5000/api/admin';

  console.log('\n=======================================');
  console.log('1. GET /api/admin/dashboard');
  let res = await fetch(`${BASE_URL}/dashboard`, { headers });
  let data = await res.json();
  console.log(JSON.stringify(data, null, 2));

  console.log('\n=======================================');
  console.log('2. GET /api/admin/users');
  res = await fetch(`${BASE_URL}/users`, { headers });
  data = await res.json();
  console.log(`Returned ${data.length} users. First user snapshot:`);
  console.log(JSON.stringify(data[0] || {}, null, 2));

  console.log('\n=======================================');
  console.log('3. GET /api/admin/transactions');
  res = await fetch(`${BASE_URL}/transactions`, { headers });
  data = await res.json();
  console.log(`Returned ${data.length} transactions.`);

  console.log('\n=======================================');
  console.log('4. GET /api/admin/deposits');
  res = await fetch(`${BASE_URL}/deposits`, { headers });
  data = await res.json();
  console.log(`Returned ${data.length} pending deposits.`);

  console.log('\n=======================================');
  console.log('5. GET /api/admin/withdrawals');
  res = await fetch(`${BASE_URL}/withdrawals`, { headers });
  data = await res.json();
  console.log(`Returned ${data.length} pending withdrawals.`);
  
  console.log('\n=======================================');
  console.log('Test completed successfully!');

  mongoose.connection.close();
}

testAdminApis().catch(console.error);
