import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const testUserCreation = async () => {
    console.log('1. Starting DB Connection Test...');
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected Successfully!');
    } catch (error) {
        console.error('❌ MongoDB Connection Failed:', error);
        process.exit(1);
    }

    console.log('2. Attempting to create a test user...');
    try {
        // Cleanup previous test user if exists
        await User.deleteOne({ email: 'test_script_user@example.com' });

        const user = await User.create({
            name: 'Test Script User',
            email: 'test_script_user@example.com',
            password: 'password123',
            hiringAs: 'Staffing Agency',
            phoneNumber: '+1234567890',
            agreedToTerms: true
        });

        console.log('✅ User Created Successfully:', user);
        console.log('✅ ID:', user._id);

        // Clean up
        await User.deleteOne({ email: 'test_script_user@example.com' });
        console.log('3. Test user cleaned up.');

    } catch (error) {
        console.error('❌ User Creation Failed:', error);
        if (error.name === 'ValidationError') {
            Object.keys(error.errors).forEach((key) => {
                console.error(`--> Validation Error for [${key}]: ${error.errors[key].message}`);
            });
        }
    } finally {
        await mongoose.disconnect();
        console.log('4. Disconnected.');
    }
};

testUserCreation();
