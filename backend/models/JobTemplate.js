import mongoose from 'mongoose';

const jobTemplateSchema = new mongoose.Schema({
    orgId: {
        type: String,
        required: true
    },
    templateName: {
        type: String,
        required: true
    },
    industry: String,
    content: {
        type: Object, // Stores field values for the template
        default: {}
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

const JobTemplate = mongoose.model('JobTemplate', jobTemplateSchema);

export default JobTemplate;
