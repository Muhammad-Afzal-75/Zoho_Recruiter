import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
    firstName: {
        type: String,
        trim: true
    },
    salutation: {
        type: String,
        enum: ['', 'Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.'],
        default: ''
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    clientName: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    workPhone: {
        type: String,
        trim: true
    },
    mobile: {
        type: String,
        trim: true
    },
    jobTitle: {
        type: String,
        trim: true
    },
    orgId: {
        type: String,
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

// Virtual field for full name
contactSchema.virtual('fullName').get(function () {
    return `${this.firstName || ''} ${this.lastName}`.trim();
});

const Contact = mongoose.model('Contact', contactSchema);
export default Contact;
