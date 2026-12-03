import { PublicClientApplication } from '@azure/msal-browser';
import { msalConfig } from '../config/authConfig';

/**
 * The single MSAL instance for the whole app. It owns the token cache.
 * Tokens live ONLY here — never copy them into Redux, props, or localStorage.
 */
export const msalInstance = new PublicClientApplication(msalConfig);
