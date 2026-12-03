import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import ErrorBanner from '../../../shared/components/ErrorBanner';
import Spinner from '../../../shared/components/Spinner';
import { ageFrom, formatDate } from '../../../shared/utils/format';
import { useGetEmployerGroupsQuery, useGetGroupMembersQuery } from '../../reference/referenceApi';
import { TIER_OPTIONS } from '../labels';
import { coveredTierSelected, employerGroupSelected, memberSelected, stepNext } from '../wizardSlice';

export default function MemberStep() {
  const dispatch = useAppDispatch();
  const { employerGroupId, memberId, coveredTier } = useAppSelector((state) => state.wizard);

  const groups = useGetEmployerGroupsQuery();
  // `skip` = don't call the API until a group is chosen.
  const members = useGetGroupMembersQuery(employerGroupId ?? 0, { skip: employerGroupId === null });

  return (
    <section className="card">
      <h2>Who is this quote for?</h2>

      <label className="field">
        <span>Employer group</span>
        {groups.isLoading ? (
          <Spinner />
        ) : (
          <select
            value={employerGroupId ?? ''}
            onChange={(e) => dispatch(employerGroupSelected(e.target.value ? Number(e.target.value) : null))}
          >
            <option value="">Select a group…</option>
            {groups.data?.map((g) => (
              <option key={g.employerGroupId} value={g.employerGroupId}>
                {g.legalName} ({g.stateCode})
              </option>
            ))}
          </select>
        )}
      </label>
      <ErrorBanner error={groups.error} title="Could not load employer groups" />

      {employerGroupId !== null && (
        <fieldset className="field">
          <legend>Member</legend>
          {members.isFetching && <Spinner />}
          <ErrorBanner error={members.error} title="Could not load members" />
          {members.data?.length === 0 && <p className="muted">No eligible members in this group.</p>}
          <div className="choice-list">
            {members.data?.map((m) => (
              <label key={m.memberId} className={`choice ${m.memberId === memberId ? 'choice--selected' : ''}`}>
                <input
                  type="radio"
                  name="member"
                  checked={m.memberId === memberId}
                  onChange={() => dispatch(memberSelected(m.memberId))}
                />
                <span>
                  <strong>
                    {m.firstName} {m.lastName}
                  </strong>
                  <small className="muted">
                    DOB {formatDate(m.dob)} · age {ageFrom(m.dob)} · {m.stateCode}
                  </small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <label className="field">
        <span>Who is covered</span>
        <select value={coveredTier} onChange={(e) => dispatch(coveredTierSelected(e.target.value as typeof coveredTier))}>
          {TIER_OPTIONS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <div className="actions">
        <span />
        <button className="btn btn--primary" disabled={!memberId} onClick={() => dispatch(stepNext())}>
          Next
        </button>
      </div>
    </section>
  );
}
