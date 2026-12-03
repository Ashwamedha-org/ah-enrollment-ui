import {
  EventType,
  type AuthenticationResult,
  type EventMessage,
  type PublicClientApplication,
} from '@azure/msal-browser';
import type { AppDispatch } from '../../app/store';
import { accountChanged, signedOut, toAccountSummary } from './authSlice';

/**
 * MSAL is event-driven; Redux is the UI's source of truth.
 * This bridge listens to MSAL events and mirrors the *account* (never tokens) into Redux.
 */
export function registerMsalEventBridge(instance: PublicClientApplication, dispatch: AppDispatch): void {
  instance.addEventCallback((event: EventMessage) => {
    switch (event.eventType) {
      case EventType.LOGIN_SUCCESS:
      case EventType.ACQUIRE_TOKEN_SUCCESS: {
        const result = event.payload as AuthenticationResult | null;
        if (result?.account) instance.setActiveAccount(result.account); // fires ACTIVE_ACCOUNT_CHANGED
        break;
      }
      case EventType.ACTIVE_ACCOUNT_CHANGED:
        dispatch(accountChanged(toAccountSummary(instance.getActiveAccount())));
        break;
      case EventType.LOGOUT_SUCCESS:
        dispatch(signedOut());
        break;
      default:
        break;
    }
  });
}
