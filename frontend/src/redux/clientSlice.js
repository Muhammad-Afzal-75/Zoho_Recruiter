import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const fetchClients = createAsyncThunk(
    'clients/fetchClients',
    async (orgId, { rejectWithValue }) => {
        try {
            const response = await fetch(`/api/clients/${orgId}`);
            if (!response.ok) throw new Error('Failed to fetch clients');
            return await response.json();
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const createClient = createAsyncThunk(
    'clients/createClient',
    async (clientData, { rejectWithValue }) => {
        try {
            const response = await fetch('/api/clients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(clientData)
            });
            if (!response.ok) throw new Error('Failed to create client');
            return await response.json();
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const clientSlice = createSlice({
    name: 'clients',
    initialState: {
        clients: [],
        loading: false,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchClients.pending, (state) => { state.loading = true; })
            .addCase(fetchClients.fulfilled, (state, action) => {
                state.loading = false;
                state.clients = action.payload;
            })
            .addCase(fetchClients.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(createClient.fulfilled, (state, action) => {
                state.clients.unshift(action.payload);
            });
    }
});

export default clientSlice.reducer;
