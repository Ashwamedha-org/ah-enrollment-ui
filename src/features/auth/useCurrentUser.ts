import { useCallback } from 'react';
import type { Role } from '../../types/api';
import { useGetMeQuery } from './authApi';

/**
 * Role/permission checks for rendering decisions (show a button, guard a route).
 * This is UX only — quote-service enforces the same rules with @RolesAllowed.
 */
export function useCurrentUser() {
  const { data: me, isLoading, error } = useGetMeQuery();

  const hasRole = useCallback(
    (...roles: Role[]) => !!me && roles.some((role) => me.roles.includes(role)),
    [me],
  );

  const hasPermission = useCallback((permission: string) => !!me && me.permissions.includes(permission), [me]);

  return { me, isLoading, error, hasRole, hasPermission };
}
