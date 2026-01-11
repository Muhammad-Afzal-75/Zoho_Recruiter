import { configureStore } from '@reduxjs/toolkit';
import jobOpeningReducer from './jobOpeningSlice';
import emailTemplateReducer from './emailTemplateSlice';
import jobTemplateReducer from './jobTemplateSlice';
import clientReducer from './clientSlice';
import contactReducer from './contactSlice';

export const store = configureStore({
    reducer: {
        jobOpening: jobOpeningReducer,
        emailTemplates: emailTemplateReducer,
        jobTemplates: jobTemplateReducer,
        clients: clientReducer,
        contacts: contactReducer
    },
});
