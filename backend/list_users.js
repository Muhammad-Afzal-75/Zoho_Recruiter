import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const listUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const users = await User.find({});
        console.log(`Checking Database... Found ${users.length} users.`);
        users.forEach(u => {
            console.log(`- [${u._id}] ${u.email} (Via: ${u.isSocialLogin ? 'Social' : 'Form'})`);
        });
    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
};

listUsers();
