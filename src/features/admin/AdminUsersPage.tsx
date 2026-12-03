import ErrorBanner from '../../shared/components/ErrorBanner';
import Spinner from '../../shared/components/Spinner';
import { formatDateTime } from '../../shared/utils/format';
import { useListUsersQuery } from './adminApi';

export default function AdminUsersPage() {
  const { data: users, isLoading, error } = useListUsersQuery();

  return (
    <>
      <h1>Users</h1>
      <p className="muted">
        Users appear here after their first sign-in (just-in-time provisioning). Roles are managed in Entra ID and
        synced on every sign-in.
      </p>
      {isLoading && <Spinner />}
      <ErrorBanner error={error} title="Could not load users" />
      {users && (
        <table className="table card">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Roles</th>
              <th>Status</th>
              <th>Last sign-in</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.userId}>
                <td>{u.displayName}</td>
                <td>{u.email}</td>
                <td>{u.roles.join(', ')}</td>
                <td>
                  <span className={`badge badge--${u.status.toLowerCase()}`}>{u.status}</span>
                </td>
                <td>{formatDateTime(u.lastLoginAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
