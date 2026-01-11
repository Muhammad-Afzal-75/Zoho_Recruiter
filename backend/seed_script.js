import mongoose from 'mongoose';
import dotenv from 'dotenv';
import EmailTemplate from './models/EmailTemplate.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const seedTemplates = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const templates = JSON.parse(fs.readFileSync(path.join(__dirname, 'seedTemplates.json'), 'utf8'));

        // This script is meant to be run manually or triggered. 
        // For a simple demo, we'll just check if templates exist for a specific test org or just insert them.
        // But better is to provide a way to "Add Default Templates" in the UI if none exist.

        // For now, let's just create a function we can call from the route if the list is empty.
        console.log('Seed data ready');
        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

seedTemplates();
