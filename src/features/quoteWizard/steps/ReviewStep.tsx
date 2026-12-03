import { skipToken } from '@reduxjs/toolkit/query/react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import ErrorBanner from '../../../shared/components/ErrorBanner';
import Spinner from '../../../shared/components/Spinner';
import { formatMoney } from '../../../shared/utils/format';
import { useGetPlansQuery } from '../../reference/referenceApi';
import { useCreateQuoteMutation, usePriceQuoteQuery } from '../../quotes/quotesApi';
import { TIER_OPTIONS } from '../labels';
import { selectPriceRequest, wizardIssues } from '../wizardSelectors';
import { stepBack, wizardReset } from '../wizardSlice';

/**
 * Review = the only place money appears.
 *   1. selections -> request body (selector)
 *   2. POST /api/quotes/price  (preview, nothing saved)
 *   3. "Save quote" -> POST /api/quotes -> navigate to the saved quote, clear the wizard
 */
export default function ReviewStep() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const request = useAppSelector(selectPriceRequest);
  const selections = useAppSelector((state) => state.wizard.selections);
  const coveredTier = useAppSelector((state) => state.wizard.coveredTier);
  const { data: plans = [] } = useGetPlansQuery();

  const issues = wizardIssues(selections, plans);
  // skipToken = "don't call the API yet" (no member, or the selection breaks a rule).
  const price = usePriceQuoteQuery(request && issues.length === 0 ? request : skipToken);
  const [createQuote, create] = useCreateQuoteMutation();

  const planName = (code: string) => plans.find((p) => p.planCode === code)?.displayName ?? code;
  const tierLabel = TIER_OPTIONS.find((t) => t.value === coveredTier)?.label ?? coveredTier;

  const save = async () => {
    if (!request) return;
    try {
      const saved = await createQuote(request).unwrap();
      navigate(`/quotes/${saved.quoteId}`);
      dispatch(wizardReset());
    } catch {
      // The error is rendered from `create.error` below.
    }
  };

  return (
    <section className="card">
      <h2>Review &amp; price</h2>
      <p className="muted">Covering: {tierLabel}</p>

      {issues.length > 0 && (
        <div className="alert alert--warn">
          {issues.map((issue) => (
            <p key={issue}>{issue}</p>
          ))}
        </div>
      )}

      {price.isFetching && <Spinner label="Pricing…" />}
      <ErrorBanner error={price.error} title="Could not price this quote" />

      {price.data && !price.isFetching && (
        <>
          <p className="muted">
            Rated at age {price.data.memberAge} in {price.data.stateCode}
          </p>
          <table className="table">
            <thead>
              <tr>
                <th>Plan</th>
                <th className="num">Base rate</th>
                <th className="num">Monthly premium</th>
              </tr>
            </thead>
            <tbody>
              {price.data.lines.map((line) => (
                <tr key={line.planCode}>
                  <td>{planName(line.planCode)}</td>
                  <td className="num">{formatMoney(line.baseMonthlyRate)}</td>
                  <td className="num">{formatMoney(line.monthlyPremium)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={2}>Total per month</th>
                <th className="num">{formatMoney(price.data.totalMonthlyPremium)}</th>
              </tr>
            </tfoot>
          </table>
        </>
      )}

      <ErrorBanner error={create.error} title="Could not save the quote" />

      <div className="actions">
        <button className="btn" onClick={() => dispatch(stepBack())}>
          Back
        </button>
        <button className="btn btn--primary" disabled={!price.data || create.isLoading} onClick={() => void save()}>
          {create.isLoading ? 'Saving…' : 'Save quote'}
        </button>
      </div>
    </section>
  );
}
