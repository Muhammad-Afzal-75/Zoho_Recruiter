import express from 'express';
import JobTemplate from '../models/JobTemplate.js';

const router = express.Router();

const defaultJobTemplates = [
    {
        "templateName": "Accountant",
        "industry": "Finance",
        "content": {
            "jobTitle": "Accountant",
            "department": "Finance",
            "jobDescription": "<p>We are looking for an experienced Accountant to manage all financial transactions, from fixed payments and variable expenses to bank deposits and budgets.</p>",
            "requirementsAndSkills": "<ul><li>Work experience as an Accountant</li><li>Excellent knowledge of accounting regulations and procedures</li><li>BS in Accounting, Finance or relevant degree</li></ul>"
        }
    },
    {
        "templateName": "Registered Nurse",
        "industry": "Healthcare",
        "content": {
            "jobTitle": "Registered Nurse",
            "department": "Healthcare",
            "jobDescription": "<p>We are looking for a Registered Nurse to care for our patients and facilitate their speedy recovery.</p>",
            "requirementsAndSkills": "<ul><li>Proven experience as a registered nurse</li><li>Excellent knowledge of nursing care methods and procedures</li><li>Degree from a registered nursing program</li></ul>"
        }
    },
    {
        "templateName": "Nanny",
        "industry": "Childcare",
        "content": {
            "jobTitle": "Nanny",
            "department": "Domestic Services",
            "jobDescription": "<p>We are looking for a Nanny to help us care for our children and manage household tasks.</p>",
            "requirementsAndSkills": "<ul><li>Proven experience as a Nanny or Babysitter</li><li>First Aid and CPR certification</li><li>Excellent communication and multitask skills</li></ul>"
        }
    }
];

// Get all job templates for an org
router.get('/:orgId', async (req, res) => {
    try {
        let templates = await JobTemplate.find({ orgId: req.params.orgId });

        if (templates.length === 0) {
            const orgTemplates = defaultJobTemplates.map(t => ({ ...t, orgId: req.params.orgId }));
            templates = await JobTemplate.insertMany(orgTemplates);
        }

        res.json(templates);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a job template
router.post('/', async (req, res) => {
    const template = new JobTemplate(req.body);
    try {
        const newTemplate = await template.save();
        res.status(201).json(newTemplate);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete a job template
router.delete('/:id', async (req, res) => {
    try {
        await JobTemplate.findByIdAndDelete(req.params.id);
        res.json({ message: 'Job Template deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
