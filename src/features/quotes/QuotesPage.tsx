import { Link } from 'react-router-dom';
import ErrorBanner from '../../shared/components/ErrorBanner';
import Spinner from '../../shared/components/Spinner';
import { formatDateTime, formatMoney } from '../../shared/utils/format';
import { useCurrentUser } from '../auth/useCurrentUser';
import { useListQuotesQuery } from './quotesApi';

export default function QuotesPage() {
  const { hasRole } = useCurrentUser();
  const { data: quotes, isLoading, isFetching, error, refetch } = useListQuotesQuery();
  // ADMIN / UNDERWRITER see everyone's quotes (server decides); show who created each.
  const seesAll = hasRole('ADMIN', 'UNDERWRITER');

  return (
    <>
      <div className="page-header">
        <h1>{seesAll ? 'All recent quotes' : 'My quotes'}</h1>
        <div className="actions">
          <button className="btn" onClick={() => void refetch()} disabled={isFetching}>
            Refresh
          </button>
          {hasRole('USER', 'BROKER', 'ADMIN') && (
            <Link className="btn btn--primary" to="/quotes/new">
              New quote
            </Link>
          )}
        </div>
      </div>

      {isLoading && <Spinner />}
      <ErrorBanner error={error} title="Could not load quotes" />
      {quotes?.length === 0 && <p className="muted">No quotes yet.</p>}

      {quotes && quotes.length > 0 && (
        <table className="table card">
          <thead>
            <tr>
              <th>Created</th>
              <th>Group</th>
              <th>Status</th>
              <th className="num">Monthly premium</th>
              {seesAll && <th>Created by</th>}
              <th />
            </tr>
          </thead>
          <tbody>
            {quotes.map((q) => (
              <tr key={q.quoteId}>
                <td>{formatDateTime(q.createdAt)}</td>
                <td>{q.employerGroupId}</td>
                <td>
                  <span className={`badge badge--${q.status.toLowerCase()}`}>{q.status}</span>
                </td>
                <td className="num">{formatMoney(q.totalMonthlyPremium)}</td>
                {seesAll && <td className="mono">{q.createdBy}</td>}
                <td>
                  <Link to={`/quotes/${q.quoteId}`}>View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
