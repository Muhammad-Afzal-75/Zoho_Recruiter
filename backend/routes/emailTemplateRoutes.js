import express from 'express';
import EmailTemplate from '../models/EmailTemplate.js';

const router = express.Router();

const defaultTemplates = [
    {
        "templateName": "Application Association",
        "subject": "New candidate associated for ${Job Openings.Posting Title}",
        "recordType": "Applications",
        "from": "user_email",
        "content": "<p>Hi ${Job Openings.Account Manager},</p><p>This is to bring to your notice that the candidate ${Candidates.First Name} ${Candidates.Last Name}, whose candidate ID is ${Candidates.Candidate ID}, has been associated with your job opening ID ${Job Openings.Job Opening ID} for the position of ${Job Openings.Posting Title}. The candidate's resume is attached for your reference.</p>",
        "storeUnder": "Public Email Templates"
    },
    {
        "templateName": "Archived Application - Application",
        "subject": "Update on your application to ${Organization.Organization Name}",
        "recordType": "Applications",
        "from": "user_email",
        "content": "<p>Dear ${Candidates.First Name},</p><p>Thank you for your interest in the ${Job Openings.Posting Title} position at ${Organization.Organization Name}.</p><p>We have received your application. However, at this time we have decided to archive your application for future consideration.</p>",
        "storeUnder": "Public Email Templates"
    },
    {
        "templateName": "Cancel Interview Notification - Candidate",
        "subject": "Cancelling interview for ${Job Openings.Posting Title} position",
        "recordType": "Interviews",
        "from": "user_email",
        "content": "<p>Hi ${Candidates.First Name},</p><p>We are writing to inform you that the interview scheduled for ${Interviews.From} has been cancelled.</p>",
        "storeUnder": "Public Email Templates"
    },
    {
        "templateName": "Hired Application - Application",
        "subject": "Your application to ${Organization.Organization Name} is shortlisted",
        "recordType": "Applications",
        "from": "user_email",
        "content": "<p>Congratulations ${Candidates.First Name}!</p><p>Your application for ${Job Openings.Posting Title} has been shortlisted.</p>",
        "storeUnder": "Public Email Templates"
    }
];

// Get all templates for an org
router.get('/:orgId', async (req, res) => {
    try {
        let templates = await EmailTemplate.find({ orgId: req.params.orgId });

        // If no templates found, seed with defaults for this org
        if (templates.length === 0) {
            const orgTemplates = defaultTemplates.map(t => ({ ...t, orgId: req.params.orgId }));
            templates = await EmailTemplate.insertMany(orgTemplates);
        }

        res.json(templates);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get a single template
router.get('/single/:id', async (req, res) => {
    try {
        const template = await EmailTemplate.findById(req.params.id);
        if (!template) return res.status(404).json({ message: 'Template not found' });
        res.json(template);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a template
router.post('/', async (req, res) => {
    const template = new EmailTemplate(req.body);
    try {
        const newTemplate = await template.save();
        res.status(201).json(newTemplate);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update a template
router.put('/:id', async (req, res) => {
    try {
        const updatedTemplate = await EmailTemplate.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        res.json(updatedTemplate);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete a template
router.delete('/:id', async (req, res) => {
    try {
        await EmailTemplate.findByIdAndDelete(req.params.id);
        res.json({ message: 'Template deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
