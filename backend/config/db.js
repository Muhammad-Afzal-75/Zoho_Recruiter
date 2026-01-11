import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const opts = {
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      family: 4 // Force IPv4
    };

    const conn = await mongoose.connect(process.env.MONGO_URI, opts);
    console.log(`MongoDB Connected: ${conn.connection.name}`);
  } catch (error) {
    console.error('MongoDB connection error:');
    console.error(error && error.stack ? error.stack : error);
    process.exit(1);
  }
};

export default connectDB;