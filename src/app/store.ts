import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from '../services/baseApi';
import authReducer from '../features/auth/authSlice';
import wizardReducer from '../features/quoteWizard/wizardSlice';
import { loadWizardState, registerWizardPersistence } from '../features/quoteWizard/wizardPersistence';

/**
 * The Redux store has three kinds of state:
 *   auth    — who is signed in (mirrored from MSAL, no tokens)
 *   wizard  — client-only UI state for the quote wizard
 *   api     — server state cache managed by RTK Query (plans, quotes, /me ...)
 */
const listener = createListenerMiddleware();
registerWizardPersistence(listener);

export const store = configureStore({
  reducer: {
    auth: authReducer,
    wizard: wizardReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  preloadedState: {
    wizard: loadWizardState(),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(listener.middleware).concat(baseApi.middleware),
  devTools: import.meta.env.DEV,
});

// Enables refetchOnFocus / refetchOnReconnect for RTK Query.
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
