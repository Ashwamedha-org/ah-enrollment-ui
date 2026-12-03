import type { ReactNode } from 'react';
import type { Role } from '../../types/api';
import { useCurrentUser } from './useCurrentUser';

interface Props {
  roles: Role[];
  children: ReactNode;
}

/** Hides a page from users without one of the roles. The API still enforces it (403). */
export default function RequireRole({ roles, children }: Props) {
  const { hasRole } = useCurrentUser();

  if (!hasRole(...roles)) {
    return (
      <section className="card">
        <h2>Access denied</h2>
        <p className="muted">This page requires one of these roles: {roles.join(', ')}.</p>
      </section>
    );
  }
  return <>{children}</>;
}
