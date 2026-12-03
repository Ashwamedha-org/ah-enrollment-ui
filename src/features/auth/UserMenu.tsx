import { useMsal } from '@azure/msal-react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { baseApi } from '../../services/baseApi';
import { wizardReset } from '../quoteWizard/wizardSlice';
import { useCurrentUser } from './useCurrentUser';

export default function UserMenu() {
  const { instance } = useMsal();
  const dispatch = useAppDispatch();
  const account = useAppSelector((state) => state.auth.account);
  const { me } = useCurrentUser();

  const signOut = () => {
    // Clear everything user-specific held in Redux before leaving the app.
    dispatch(wizardReset());
    dispatch(baseApi.util.resetApiState());
    void instance.logoutRedirect({ account: instance.getActiveAccount() });
  };

  return (
    <div className="user-menu">
      <div className="user-menu__who">
        <strong>{me?.displayName ?? account?.name}</strong>
        <span className="muted">{me?.roles.join(' · ')}</span>
      </div>
      <button className="btn" onClick={signOut}>
        Sign out
      </button>
    </div>
  );
}
