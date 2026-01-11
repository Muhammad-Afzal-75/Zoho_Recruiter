import mongoose from 'mongoose';

const emailTemplateSchema = new mongoose.Schema({
    orgId: {
        type: String,
        required: true
    },
    recordType: {
        type: String,
        required: true
    },
    templateName: {
        type: String,
        required: true
    },
    storeUnder: {
        type: String,
        default: 'Public Email Templates'
    },
    from: {
        type: String,
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    replyTo: String,
    addSignature: {
        type: Boolean,
        default: false
    },
    attachmentCategory: String,
    content: {
        type: String,
        required: true
    },
    footer: String,
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

const EmailTemplate = mongoose.model('EmailTemplate', emailTemplateSchema);

export default EmailTemplate;
