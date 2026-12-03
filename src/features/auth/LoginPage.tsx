import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import { InteractionStatus } from '@azure/msal-browser';
import { Navigate } from 'react-router-dom';
import { loginRequest } from '../../config/authConfig';

export default function LoginPage() {
  const { instance, inProgress } = useMsal();
  const isAuthenticated = useIsAuthenticated();

  if (isAuthenticated) return <Navigate to="/" replace />;

  const busy = inProgress !== InteractionStatus.None;

  return (
    <main className="login">
      <div className="card login__card">
        <h1>A&amp;H Enrollment</h1>
        <p className="muted">Accident &amp; Health rate-quote portal</p>
        <button
          className="btn btn--primary"
          disabled={busy}
          onClick={() => void instance.loginRedirect(loginRequest)}
        >
          {busy ? 'Signing in…' : 'Sign in with Microsoft'}
        </button>
      </div>
    </main>
  );
}
