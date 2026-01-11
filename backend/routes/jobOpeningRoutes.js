import express from 'express';
import JobOpening from '../models/JobOpening.js';

const router = express.Router();

// Get all job openings for an org
router.get('/:orgId', async (req, res) => {
    try {
        const jobs = await JobOpening.find({ orgId: req.params.orgId }).sort({ createdAt: -1 });
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a job opening
router.post('/', async (req, res) => {
    const job = new JobOpening(req.body);
    try {
        const newJob = await job.save();
        res.status(201).json(newJob);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update a job opening
router.put('/:id', async (req, res) => {
    try {
        const updatedJob = await JobOpening.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedJob);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete a job opening
router.delete('/:id', async (req, res) => {
    try {
        await JobOpening.findByIdAndDelete(req.params.id);
        res.json({ message: 'Job Opening deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
