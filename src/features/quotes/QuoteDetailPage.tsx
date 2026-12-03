import { Link, useParams } from 'react-router-dom';
import { skipToken } from '@reduxjs/toolkit/query/react';
import ErrorBanner from '../../shared/components/ErrorBanner';
import Spinner from '../../shared/components/Spinner';
import { formatDateTime, formatMoney } from '../../shared/utils/format';
import { useGetPlansQuery } from '../reference/referenceApi';
import { useGetQuoteQuery } from './quotesApi';

export default function QuoteDetailPage() {
  const { quoteId } = useParams<{ quoteId: string }>();
  const { data: quote, isLoading, error } = useGetQuoteQuery(quoteId ?? skipToken);
  const { data: plans = [] } = useGetPlansQuery();
  const planName = (code: string) => plans.find((p) => p.planCode === code)?.displayName ?? code;

  return (
    <>
      <p>
        <Link to="/quotes">← Back to quotes</Link>
      </p>
      {isLoading && <Spinner />}
      <ErrorBanner error={error} title="Could not load this quote" />

      {quote && (
        <section className="card">
          <div className="page-header">
            <h1>Quote</h1>
            <span className={`badge badge--${quote.status.toLowerCase()}`}>{quote.status}</span>
          </div>
          <dl className="details">
            <dt>Quote id</dt>
            <dd className="mono">{quote.quoteId}</dd>
            <dt>Employer group</dt>
            <dd>{quote.employerGroupId}</dd>
            <dt>Member</dt>
            <dd className="mono">{quote.memberId}</dd>
            <dt>Created</dt>
            <dd>{formatDateTime(quote.createdAt)}</dd>
            <dt>Valid until</dt>
            <dd>{formatDateTime(quote.expiresAt)}</dd>
          </dl>

          <table className="table">
            <thead>
              <tr>
                <th>Plan</th>
                <th>Covered</th>
                <th className="num">Base rate</th>
                <th className="num">Monthly premium</th>
              </tr>
            </thead>
            <tbody>
              {quote.lines.map((line) => (
                <tr key={line.planCode}>
                  <td>{planName(line.planCode)}</td>
                  <td>{line.coveredTier}</td>
                  <td className="num">{formatMoney(line.baseMonthlyRate)}</td>
                  <td className="num">{formatMoney(line.monthlyPremium)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={3}>Total per month</th>
                <th className="num">{formatMoney(quote.totalMonthlyPremium)}</th>
              </tr>
            </tfoot>
          </table>
        </section>
      )}
    </>
  );
}
