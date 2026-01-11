import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = '/api/job-openings';

export const fetchJobOpenings = createAsyncThunk(
    'jobOpening/fetchJobOpenings',
    async (orgId, { rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/${orgId}`);
            if (!response.ok) {
                const error = await response.json();
                return rejectWithValue(error.message || 'Failed to fetch');
            }
            return await response.json();
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const createJobOpening = createAsyncThunk(
    'jobOpening/createJobOpening',
    async (jobData, { rejectWithValue }) => {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(jobData)
            });
            if (!response.ok) {
                const error = await response.json();
                return rejectWithValue(error.message || 'Failed to create');
            }
            return await response.json();
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

const initialState = {
    loading: false,
    error: null,
    success: false,
    jobOpeningData: {
        postingTitle: '',
        contactName: '',
        assignedRecruiters: '',
        targetDate: '',
        jobOpeningStatus: 'In-progress',
        industry: 'None',
        salary: '',
        clientName: '',
        accountManager: 'M.Afzal',
        dateOpened: new Date().toISOString().split('T')[0],
        jobType: 'Full time',
        workExperience: 'None',
        requiredSkills: '',
        city: '',
        country: 'None',
        province: '',
        postalCode: '',
        numberOfPositions: 1,
        expectedRevenue: '',
        actualRevenue: '',
        missedRevenue: '',
        revenuePerPosition: '',
        jobDescription: '',
        requirements: '',
        benefits: ''
    },
    initialLayout: [
        {
            id: 'section-job-info',
            title: 'Job Opening Information',
            fields: [
                { id: 'postingTitle', label: 'Posting Title', type: 'Single Line', required: true },
                { id: 'jobOpeningId', label: 'Job Opening ID', type: 'Auto-Number', required: false },
                { id: 'clientName', label: 'Client Name', type: 'Lookup', required: true },
                { id: 'contactName', label: 'Contact Name', type: 'Lookup', required: false },
                { id: 'accountManager', label: 'Account Manager', type: 'Lookup', required: false },
                { id: 'assignedRecruiters', label: 'Assigned Recruiter(s)', type: 'Single Line', required: false },
                { id: 'dateOpened', label: 'Date Opened', type: 'Date', required: false },
                { id: 'targetDate', label: 'Target Date', type: 'Date', required: false },
                { id: 'jobType', label: 'Job Type', type: 'Pick List', required: false, options: ['Full time', 'Part time', 'Contract'] },
                { id: 'jobOpeningStatus', label: 'Job Opening Status', type: 'Pick List', required: false, options: ['In-progress', 'On-hold', 'Filled'] },
                { id: 'workExperience', label: 'Work Experience', type: 'Pick List', required: false, options: ['None', '1-3 years', '3-5 years'] },
                { id: 'industry', label: 'Industry', type: 'Pick List', required: false, options: ['None', 'IT', 'Healthcare'] },
                { id: 'requiredSkills', label: 'Required Skills', type: 'Multi-Line', required: false },
                { id: 'salary', label: 'Salary', type: 'Single Line', required: false }
            ]
        },
        {
            id: 'section-address-info',
            title: 'Address Information',
            fields: [
                { id: 'city', label: 'City', type: 'Single Line', required: false },
                { id: 'province', label: 'Province', type: 'Single Line', required: false },
                { id: 'country', label: 'Country', type: 'Pick List', required: false, options: ['None', 'Pakistan', 'USA'] },
                { id: 'postalCode', label: 'Postal Code', type: 'Single Line', required: false }
            ]
        },
        {
            id: 'section-forecast',
            title: 'Forecast Details',
            fields: [
                { id: 'numberOfPositions', label: 'Number of Positions', type: 'Number', required: false },
                { id: 'revenuePerPosition', label: 'Revenue per Position', type: 'Currency', required: false },
                { id: 'expectedRevenue', label: 'Expected Revenue', type: 'Currency', required: false, readOnly: true },
                { id: 'actualRevenue', label: 'Actual Revenue', type: 'Currency', required: false, readOnly: true },
                { id: 'missedRevenue', label: 'Missed Revenue', type: 'Currency', required: false, readOnly: true }
            ]
        },
        {
            id: 'section-description',
            title: 'Description Information',
            fields: [
                { id: 'jobDescription', label: 'Job Description', type: 'Rich Text', required: false },
                { id: 'requirements', label: 'Requirements', type: 'Rich Text', required: false },
                { id: 'benefits', label: 'Benefits', type: 'Rich Text', required: false }
            ]
        }
    ]
};

const jobOpeningSlice = createSlice({
    name: 'jobOpening',
    initialState: {
        ...initialState,
        jobOpenings: [],
    },
    reducers: {
        updateFormField: (state, action) => {
            const { field, value } = action.payload;
            state.jobOpeningData[field] = value;
        },
        applyTemplate: (state, action) => {
            const templateContent = action.payload;
            // Map template content to form fields
            if (templateContent.jobTitle) state.jobOpeningData.postingTitle = templateContent.jobTitle;
            if (templateContent.industry) state.jobOpeningData.industry = templateContent.industry;
            if (templateContent.jobDescription) state.jobOpeningData.jobDescription = templateContent.jobDescription;
            if (templateContent.requirementsAndSkills) state.jobOpeningData.requirements = templateContent.requirementsAndSkills;
        },
        resetForm: (state) => {
            state.jobOpeningData = initialState.jobOpeningData;
            state.success = false;
        },
        updateLayout: (state, action) => {
            state.initialLayout = action.payload;
        },
        addFieldToLayout: (state, action) => {
            const { sectionId, field } = action.payload;
            const section = state.initialLayout.find(s => s.id === sectionId);
            if (section) {
                section.fields.push(field);
                if (state.jobOpeningData[field.id] === undefined) {
                    state.jobOpeningData[field.id] = '';
                }
            }
        },
        removeFieldFromLayout: (state, action) => {
            const { sectionId, fieldId } = action.payload;
            const section = state.initialLayout.find(s => s.id === sectionId);
            if (section) {
                section.fields = section.fields.filter(f => f.id !== fieldId);
            }
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setSuccess: (state, action) => {
            state.success = action.payload;
            state.loading = false;
        },
        setError: (state, action) => {
            state.error = action.payload;
            state.loading = false;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchJobOpenings.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchJobOpenings.fulfilled, (state, action) => {
                state.loading = false;
                state.jobOpenings = action.payload;
            })
            .addCase(fetchJobOpenings.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(createJobOpening.pending, (state) => {
                state.loading = true;
            })
            .addCase(createJobOpening.fulfilled, (state, action) => {
                state.loading = false;
                state.success = true;
                state.jobOpenings.unshift(action.payload);
            })
            .addCase(createJobOpening.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            });
    }
});

export const { updateFormField, applyTemplate, resetForm, updateLayout, addFieldToLayout, removeFieldFromLayout, setLoading, setSuccess, setError } = jobOpeningSlice.actions;
export default jobOpeningSlice.reducer;
