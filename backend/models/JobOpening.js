import mongoose from 'mongoose';

const jobOpeningSchema = new mongoose.Schema({
    orgId: {
        type: String,
        required: true
    },
    jobOpeningId: {
        type: String,
        unique: true
    },
    postingTitle: {
        type: String,
        required: true
    },
    contactName: String,
    assignedRecruiters: String,
    targetDate: Date,
    jobOpeningStatus: {
        type: String,
        default: 'In-progress'
    },
    industry: String,
    salary: String,
    clientName: String,
    accountManager: String,
    dateOpened: {
        type: Date,
        default: Date.now
    },
    jobType: String,
    workExperience: String,
    requiredSkills: String,
    city: String,
    country: String,
    province: String,
    postalCode: String,
    numberOfPositions: {
        type: Number,
        default: 1
    },
    expectedRevenue: Number,
    actualRevenue: Number,
    missedRevenue: Number,
    revenuePerPosition: Number,
    jobDescription: String,
    requirements: String,
    benefits: String,
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    additionalFields: {
        type: Map,
        of: mongoose.Schema.Types.Mixed
    }
}, { timestamps: true });

// Auto-generate Job Opening ID (e.g., ZR_1_JOB)
jobOpeningSchema.pre('save', async function () {
    if (!this.jobOpeningId) {
        const count = await this.constructor.countDocuments({ orgId: this.orgId });
        this.jobOpeningId = `ZR_${count + 1}_JOB`;
    }
});

const JobOpening = mongoose.model('JobOpening', jobOpeningSchema);

export default JobOpening;
