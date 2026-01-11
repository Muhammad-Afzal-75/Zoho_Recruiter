import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = 'http://localhost:5000/api/email-templates';

export const fetchTemplates = createAsyncThunk(
    'emailTemplates/fetchTemplates',
    async (orgId) => {
        const response = await fetch(`${API_URL}/${orgId}`);
        return await response.json();
    }
);

export const createTemplate = createAsyncThunk(
    'emailTemplates/createTemplate',
    async (templateData) => {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(templateData)
        });
        return await response.json();
    }
);

export const updateTemplate = createAsyncThunk(
    'emailTemplates/updateTemplate',
    async ({ id, templateData }) => {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(templateData)
        });
        return await response.json();
    }
);

export const deleteTemplate = createAsyncThunk(
    'emailTemplates/deleteTemplate',
    async (id) => {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        return id;
    }
);

const emailTemplateSlice = createSlice({
    name: 'emailTemplates',
    initialState: {
        templates: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchTemplates.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchTemplates.fulfilled, (state, action) => {
                state.loading = false;
                state.templates = action.payload;
            })
            .addCase(fetchTemplates.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(createTemplate.fulfilled, (state, action) => {
                state.templates.push(action.payload);
            })
            .addCase(updateTemplate.fulfilled, (state, action) => {
                const index = state.templates.findIndex(t => t._id === action.payload._id);
                if (index !== -1) {
                    state.templates[index] = action.payload;
                }
            })
            .addCase(deleteTemplate.fulfilled, (state, action) => {
                state.templates = state.templates.filter(t => t._id !== action.payload);
            });
    },
});

export default emailTemplateSlice.reducer;
