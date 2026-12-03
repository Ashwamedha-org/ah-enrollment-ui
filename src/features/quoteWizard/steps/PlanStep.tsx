import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import ErrorBanner from '../../../shared/components/ErrorBanner';
import Spinner from '../../../shared/components/Spinner';
import type { Product } from '../../../types/api';
import { useGetPlansQuery } from '../../reference/referenceApi';
import { PRODUCT_LABEL } from '../labels';
import { planSelected, stepBack, stepNext } from '../wizardSlice';

/** One component serves the AD&D, CI and HI steps — only the product differs. */
export default function PlanStep({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const selected = useAppSelector((state) => state.wizard.selections[product]);
  const { data: plans, isLoading, error } = useGetPlansQuery();

  const options = (plans ?? []).filter((p) => p.product === product);
  const choose = (planCode: string | null) => dispatch(planSelected({ product, planCode }));

  return (
    <section className="card">
      <h2>{PRODUCT_LABEL[product]}</h2>
      {product === 'CI' && <p className="muted">A rider — it can only be added together with a base plan.</p>}
      {isLoading && <Spinner />}
      <ErrorBanner error={error} title="Could not load plans" />

      <div className="choice-list">
        <label className={`choice ${selected === null ? 'choice--selected' : ''}`}>
          <input type="radio" name={product} checked={selected === null} onChange={() => choose(null)} />
          <span>No {PRODUCT_LABEL[product]} coverage</span>
        </label>
        {options.map((plan) => (
          <label key={plan.planCode} className={`choice ${selected === plan.planCode ? 'choice--selected' : ''}`}>
            <input
              type="radio"
              name={product}
              checked={selected === plan.planCode}
              onChange={() => choose(plan.planCode)}
            />
            <span>
              <strong>{plan.displayName}</strong>
              <small className="muted">
                {plan.tier} · {plan.planCode}
              </small>
            </span>
          </label>
        ))}
      </div>

      <div className="actions">
        <button className="btn" onClick={() => dispatch(stepBack())}>
          Back
        </button>
        <button className="btn btn--primary" onClick={() => dispatch(stepNext())}>
          Next
        </button>
      </div>
    </section>
  );
}
