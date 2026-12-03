import { InteractionRequiredAuthError } from '@azure/msal-browser';
import { apiTokenRequest } from '../config/authConfig';
import { msalInstance } from './msalInstance';

export class NotSignedInError extends Error {
  constructor() {
    super('You are not signed in.');
    this.name = 'NotSignedInError';
  }
}

/**
 * Returns a valid access token for ah-api-dev.
 * acquireTokenSilent serves from cache, or silently refreshes using the refresh token.
 * Only when Entra demands user interaction (consent, MFA, expired session) do we redirect.
 */
export async function acquireApiToken(): Promise<string> {
  const account = msalInstance.getActiveAccount();
  if (!account) throw new NotSignedInError();

  try {
    const result = await msalInstance.acquireTokenSilent({ ...apiTokenRequest, account });
    return result.accessToken;
  } catch (error) {
    if (error instanceof InteractionRequiredAuthError) {
      // Navigates away from the app; the promise never meaningfully resolves.
      await msalInstance.acquireTokenRedirect({ ...apiTokenRequest, account });
    }
    throw error;
  }
}
