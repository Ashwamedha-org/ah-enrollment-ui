import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import { InteractionStatus } from '@azure/msal-browser';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import ErrorBanner from '../../shared/components/ErrorBanner';
import Spinner from '../../shared/components/Spinner';
import { useGetMeQuery } from './authApi';

/**
 * Gate for every private route:
 *   1. wait while MSAL is processing a redirect,
 *   2. not signed in  -> /login,
 *   3. signed in      -> load /api/me (this also provisions the user row server-side),
 *   4. /api/me fails  -> show why (e.g. ACCOUNT_DISABLED) instead of a broken app.
 */
export default function RequireAuth() {
  const { inProgress } = useMsal();
  const isAuthenticated = useIsAuthenticated();
  const location = useLocation();
  const { isLoading, error } = useGetMeQuery(undefined, { skip: !isAuthenticated });

  if (inProgress !== InteractionStatus.None) return <Spinner label="Completing sign-in…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (isLoading) return <Spinner label="Loading your profile…" />;
  if (error) {
    return (
      <main className="page">
        <ErrorBanner error={error} title="We could not load your profile" />
      </main>
    );
  }
  return <Outlet />;
}
