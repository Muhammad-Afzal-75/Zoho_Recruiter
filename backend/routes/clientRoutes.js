import express from 'express';
import Client from '../models/Client.js';

const router = express.Router();

// Get all clients for an org
router.get('/:orgId', async (req, res) => {
    try {
        const clients = await Client.find({ orgId: req.params.orgId }).sort({ createdAt: -1 });
        res.json(clients);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a new client
router.post('/', async (req, res) => {
    try {
        const newClient = new Client(req.body);
        const savedClient = await newClient.save();
        res.status(201).json(savedClient);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

export default router;
