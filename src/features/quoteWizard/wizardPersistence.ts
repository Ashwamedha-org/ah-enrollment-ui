import type { ListenerMiddlewareInstance } from '@reduxjs/toolkit';
import { signedOut } from '../auth/authSlice';
import { initialWizardState, wizardReset, type WizardState } from './wizardSlice';

/**
 * Keeps the wizard alive across page refreshes and the MSAL login redirect.
 * sessionStorage = per-tab and cleared when the tab closes. Only ids are stored (no names/DOB).
 * Later, the same idea moves server-side (Redis) so a user can resume on another device.
 */
const STORAGE_KEY = 'ah.wizard.v1';

export function loadWizardState(): WizardState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return initialWizardState;
    const parsed = JSON.parse(raw) as Partial<WizardState>;
    return {
      ...initialWizardState,
      ...parsed,
      selections: { ...initialWizardState.selections, ...parsed.selections },
    };
  } catch {
    return initialWizardState;
  }
}

export function registerWizardPersistence(listener: ListenerMiddlewareInstance): void {
  listener.startListening({
    predicate: (action) => action.type.startsWith('wizard/'),
    effect: (action, api) => {
      if (wizardReset.match(action)) {
        sessionStorage.removeItem(STORAGE_KEY);
        return;
      }
      const { wizard } = api.getState() as { wizard: WizardState };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(wizard));
    },
  });

  listener.startListening({
    actionCreator: signedOut,
    effect: () => sessionStorage.removeItem(STORAGE_KEY),
  });
}
