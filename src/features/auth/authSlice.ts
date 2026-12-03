import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AccountInfo } from '@azure/msal-browser';

/**
 * A serialisable snapshot of "who is signed in" for the UI (name in the header, etc.).
 * Deliberately NO tokens here: Redux state is visible in DevTools and easy to leak.
 * Roles are NOT here either — they come from GET /api/me (see authApi).
 */
export interface AccountSummary {
  homeAccountId: string;
  name: string;
  username: string;
}

export interface AuthState {
  account: AccountSummary | null;
}

const initialState: AuthState = { account: null };

export const toAccountSummary = (account: AccountInfo | null): AccountSummary | null =>
  account
    ? { homeAccountId: account.homeAccountId, name: account.name ?? account.username, username: account.username }
    : null;

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    accountChanged(state, action: PayloadAction<AccountSummary | null>) {
      state.account = action.payload;
    },
    signedOut(state) {
      state.account = null;
    },
  },
});

export const { accountChanged, signedOut } = authSlice.actions;
export default authSlice.reducer;
