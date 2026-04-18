import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/tracksafe';
    await mongoose.connect(uri);
    console.log('MongoDB Connected...');
  } catch (err: any) {
    console.error('Database connection error:', err.message);
    process.exit(1);
  }
};

export default connectDB;
