import mongoose from 'mongoose';

// Connect to MongoDB using MONGO_URI from .env
const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/smart_college_db';
  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Error: ${error.message}`);
    console.log('Server running without DB connection. Check MONGO_URI in .env when ready.');
  }
};

export default connectDB;
