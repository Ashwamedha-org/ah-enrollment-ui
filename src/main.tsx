import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { MsalProvider } from '@azure/msal-react';
import App from './app/App';
import { store } from './app/store';
import { missingEnv } from './config/env';
import { registerMsalEventBridge } from './features/auth/msalEventBridge';
import { accountChanged, toAccountSummary } from './features/auth/authSlice';
import { msalInstance } from './services/msalInstance';
import ConfigErrorPage from './shared/components/ConfigErrorPage';
import './index.css';

/**
 * ENTRY POINT — control starts here.
 *   1. Check config.
 *   2. Initialise MSAL (loads the token cache from sessionStorage).
 *   3. Pick the active account (if the user signed in earlier in this tab).
 *   4. Bridge MSAL events -> Redux.
 *   5. Render providers: MSAL (auth) > Redux (state) > Router (URLs) > App (routes).
 *      MsalProvider also finishes a pending login redirect (handleRedirectPromise).
 */
const root = createRoot(document.getElementById('root')!);

if (missingEnv.length > 0) {
  root.render(<ConfigErrorPage missing={missingEnv} />);
} else {
  void msalInstance.initialize().then(() => {
    const [firstAccount] = msalInstance.getAllAccounts();
    if (!msalInstance.getActiveAccount() && firstAccount) {
      msalInstance.setActiveAccount(firstAccount);
    }

    registerMsalEventBridge(msalInstance, store.dispatch);
    store.dispatch(accountChanged(toAccountSummary(msalInstance.getActiveAccount())));

    root.render(
      <StrictMode>
        <MsalProvider instance={msalInstance}>
          <Provider store={store}>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </Provider>
        </MsalProvider>
      </StrictMode>,
    );
  });
}
