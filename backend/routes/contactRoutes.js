import express from 'express';
import Contact from '../models/Contact.js';

const router = express.Router();

// Get all contacts for an org
router.get('/:orgId', async (req, res) => {
    try {
        const contacts = await Contact.find({ orgId: req.params.orgId }).sort({ createdAt: -1 });
        res.json(contacts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a new contact
router.post('/', async (req, res) => {
    try {
        const newContact = new Contact(req.body);
        const savedContact = await newContact.save();
        res.status(201).json(savedContact);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

export default router;
