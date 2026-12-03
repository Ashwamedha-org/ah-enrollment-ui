import {
  BrowserCacheLocation,
  LogLevel,
  type Configuration,
  type RedirectRequest,
  type SilentRequest,
} from '@azure/msal-browser';
import { env } from './env';

/**
 * MSAL configuration for the SPA registration (ah-enrollment-ui-dev).
 * - Authorization Code + PKCE: no client secret exists in the browser.
 * - sessionStorage: tokens die with the tab (safer than localStorage on shared machines).
 */
export const msalConfig: Configuration = {
  auth: {
    clientId: env.spaClientId,
    authority: `https://login.microsoftonline.com/${env.tenantId}`,
    redirectUri: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: BrowserCacheLocation.SessionStorage,
  },
  system: {
    loggerOptions: {
      logLevel: LogLevel.Warning,
      piiLoggingEnabled: false,
      loggerCallback: (level, message, containsPii) => {
        if (containsPii) return;
        if (level === LogLevel.Error) console.error(message);
        else if (level === LogLevel.Warning) console.warn(message);
      },
    },
  },
};

/** Delegated scopes exposed by the API registration (ah-api-dev). */
const apiScope = (name: string) => `api://${env.apiClientId}/${name}`;

export const apiScopes = {
  quoteRead: apiScope('Quote.Read'),
  quoteCreate: apiScope('Quote.Create'),
} as const;

/** Scopes for the access token attached to every /api call. Audience = ah-api-dev. */
export const apiTokenRequest: Omit<SilentRequest, 'account'> = {
  scopes: [apiScopes.quoteRead, apiScopes.quoteCreate],
};

/** Ask for API consent during sign-in so the first API call does not need another redirect. */
export const loginRequest: RedirectRequest = {
  scopes: ['openid', 'profile', 'offline_access', ...apiTokenRequest.scopes],
};
