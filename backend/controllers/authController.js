import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import nodemailer from 'nodemailer';
import { getNextOrgId } from '../utils/orgUtils.js';


const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};


export const registerUser = async (req, res) => {
    const { name, email, password, hiringAs, phoneNumber, agreedToTerms, orgId } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // If orgId is not provided (new signup), generate a new one
        // If orgId is provided (e.g. by an existing user creating another), use that
        const finalOrgId = orgId || await getNextOrgId();

        const user = await User.create({
            name,
            email,
            password,
            hiringAs,
            phoneNumber,
            agreedToTerms,
            orgId: finalOrgId
        });

        if (user) {
            const token = generateToken(user._id);

            // 🟢 Set cookie BEFORE sending response
            res.cookie("token", token, {
                httpOnly: true,
                secure: false, // production me true
                sameSite: 'lax',
                maxAge: 30 * 24 * 60 * 60 * 1000
            });

            return res.status(201).json({
                _id: user._id,
                name: user.name,
                hiringAs: user.hiringAs,
                email: user.email,
                orgId: user.orgId,
                message: 'User registered successfully'
            });
        } else {
            return res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};



export const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email }).select('+password');

        if (user && (await user.matchPassword(password))) {
            const token = generateToken(user._id);

            // 🟢 Set cookie BEFORE sending response
            res.cookie('token', token, {
                httpOnly: true,
                secure: false, // production me true
                sameSite: 'lax',
                maxAge: 30 * 24 * 60 * 60 * 1000
            });

            return res.json({
                _id: user._id,
                name: user.name,
                hiringAs: user.hiringAs,
                email: user.email,
                orgId: user.orgId,
                message: 'Login successful'
            });
        } else {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};



export const forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }


        const resetToken = user.getResetPasswordToken();

        await user.save({ validateBeforeSave: false });

        // Create reset url
        const resetUrl = `${req.protocol}://${req.get('host')}/api/auth/resetpassword/${resetToken}`;

        console.log('----------------------------------------------------');
        console.log('RESET PASSWORD URL (Use this for testing):');
        console.log(resetUrl);
        console.log('----------------------------------------------------');

        const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;

        try {
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: process.env.SMTP_PORT,
                auth: {
                    user: process.env.SMTP_EMAIL,
                    pass: process.env.SMTP_PASSWORD,
                },
            });

            await transporter.sendMail({
                from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
                to: user.email,
                subject: 'Password Reset Token',
                text: message,
            });

            res.status(200).json({ success: true, data: 'Email sent' });
        } catch (err) {
            console.log(err);
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;

            await user.save({ validateBeforeSave: false });

            return res.status(500).json({ message: 'Email could not be sent' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


export const resetPassword = async (req, res) => {
    // Get hashed token
    const resetPasswordToken = crypto
        .createHash('sha256')
        .update(req.params.resetToken)
        .digest('hex');

    try {
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid token' });
        }

        // Set new password
        user.password = req.body.password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        const token = generateToken(user._id);

        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: false, // production me true
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            success: true,
            data: 'Password updated success',
            orgId: user.orgId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const logoutUser = (req, res) => {
    res.clearCookie("token");
    res.json({ message: "Logged out successfully" });
}

export const socialAuthCallback = (req, res) => {
    // req.user contains the authenticated user
    if (!req.user) {
        return res.redirect('http://localhost:5173/login?error=Authentication Failed');
    }

    const token = generateToken(req.user._id);

    console.log('----------------------------------------------------');
    console.log('SOCIAL LOGIN SUCCESS');
    console.log('User:', req.user.email);
    console.log('Generated Token:', token);
    console.log('----------------------------------------------------');

    // Set cookie
    res.cookie('token', token, {
        httpOnly: true,
        secure: false, // production me true
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000
    });

    // Pass user data in query params and redirect to dashboard
    const userData = encodeURIComponent(JSON.stringify({
        name: req.user.name,
        email: req.user.email,
        hiringAs: req.user.hiringAs || null,
        _id: req.user._id,
        orgId: req.user.orgId
    }));
    res.redirect(`http://localhost:5173/${req.user.orgId}/dashboard?userData=${userData}`);
};

export const sendOTP = async (req, res) => {
    const { email } = req.body;
    console.log(`DEBUG: Received OTP request for: ${email}`); // DEBUG LOG

    try {
        const user = await User.findOne({ email });
        console.log('DEBUG: User found:', user ? 'Yes' : 'No'); // DEBUG LOG

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
        await user.save({ validateBeforeSave: false });

        console.log('----------------------------------------------------');
        console.log('EMAIL OTP (Use this for testing):', otp);
        console.log('----------------------------------------------------');

        const message = `Your One-Time Password (OTP) is: \n\n ${otp}`;

        try {
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: process.env.SMTP_PORT,
                secure: true, // true for 465, false for other ports
                auth: {
                    user: process.env.SMTP_EMAIL,
                    pass: process.env.SMTP_PASSWORD,
                },
            });

            await transporter.sendMail({
                from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
                to: user.email,
                subject: 'Your Login OTP',
                text: message,
            });

            res.status(200).json({ success: true, data: 'OTP sent' });
        } catch (err) {
            console.log(err);
            // Don't clear OTP immediately to allow manual testing via console log
            return res.status(200).json({ success: true, data: 'OTP Generated (Check Console)' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;
    try {
        const user = await User.findOne({
            email,
            otp,
            otpExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        user.otp = undefined;
        user.otpExpire = undefined;
        await user.save({ validateBeforeSave: false });

        res.status(200).json({
            success: true,
            data: 'OTP Verified',
            token: generateToken(user._id),
            orgId: user.orgId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            user.phoneNumber = req.body.phoneNumber || user.phoneNumber;
            user.bio = req.body.bio || user.bio;
            user.location = req.body.location || user.location;
            user.designation = req.body.designation || user.designation;

            if (req.body.password) {
                user.password = req.body.password;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                hiringAs: updatedUser.hiringAs,
                phoneNumber: updatedUser.phoneNumber,
                bio: updatedUser.bio,
                location: updatedUser.location,
                designation: updatedUser.designation,
                orgId: updatedUser.orgId,
                token: generateToken(updatedUser._id),
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
