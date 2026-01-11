import 'dotenv/config';
import express from 'express';

import connectDB from './config/db.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import session from 'express-session';
import authRoutes from './routes/authRoutes.js';
import emailTemplateRoutes from './routes/emailTemplateRoutes.js';
import jobTemplateRoutes from './routes/jobTemplateRoutes.js';
import jobOpeningRoutes from './routes/jobOpeningRoutes.js';
import clientRoutes from './routes/clientRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import passport from 'passport';
import './config/passport.js'; // Import passport config to load strategies
const app = express();

connectDB();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: 'http://localhost:5173', // Frontend URL
  credentials: true
}));

// Add express-session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-very-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // Set to true if using https
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/email-templates', emailTemplateRoutes);
app.use('/api/job-templates', jobTemplateRoutes);
app.use('/api/job-openings', jobOpeningRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/contacts', contactRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});