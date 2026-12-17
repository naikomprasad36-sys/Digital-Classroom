import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

import 'dotenv/config';

import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './models/user.js';

const createTeacher = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const name = process.env.TEACHER_NAME;
    const email = process.env.TEACHER_EMAIL?.trim().toLowerCase();
    const password = process.env.TEACHER_PASSWORD;

    if (!name || !email || !password || password.length < 6) {
      throw new Error('Provide valid teacher details and password (minimum 6 characters)');
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log('This email is already registered.');
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'teacher',
    });

    console.log('Teacher account created successfully!');
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createTeacher();
