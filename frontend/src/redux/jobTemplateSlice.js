import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = 'http://localhost:5000/api/job-templates';

export const fetchJobTemplates = createAsyncThunk(
    'jobTemplates/fetchJobTemplates',
    async (orgId) => {
        const response = await fetch(`${API_URL}/${orgId}`);
        return await response.json();
    }
);

export const createJobTemplate = createAsyncThunk(
    'jobTemplates/createJobTemplate',
    async (templateData) => {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(templateData)
        });
        return await response.json();
    }
);

export const deleteJobTemplate = createAsyncThunk(
    'jobTemplates/deleteJobTemplate',
    async (id) => {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        return id;
    }
);

const jobTemplateSlice = createSlice({
    name: 'jobTemplates',
    initialState: {
        templates: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchJobTemplates.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchJobTemplates.fulfilled, (state, action) => {
                state.loading = false;
                state.templates = action.payload;
            })
            .addCase(fetchJobTemplates.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(createJobTemplate.fulfilled, (state, action) => {
                state.templates.push(action.payload);
            })
            .addCase(deleteJobTemplate.fulfilled, (state, action) => {
                state.templates = state.templates.filter(t => t._id !== action.payload);
            });
    },
});

export default jobTemplateSlice.reducer;
