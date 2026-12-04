
require('dotenv').config();
const config = require('../config/env');
const User = require('../models/User');
const { connectDB, disconnectDB } = require('../config/db');

const seedAdmin = async () => {
  try {

const name = config.adminName;
const email = config.adminEmail;
const password = config.adminPassword;

    if (!name || !email || !password) {
      throw new Error('Please provide ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env');
    }

    await connectDB();

    const existingAdmin = await User.findByEmailWithPassword(email.trim().toLowerCase());

    if (existingAdmin) {
      console.log('Admin account already exists.');
      return;
    }

    await User.create({
      name,
      email,
      password,
      role: 'admin'
    });

    console.log('Admin account created successfully.');
  } catch (error) {
    console.error('Error creating admin:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

seedAdmin();
