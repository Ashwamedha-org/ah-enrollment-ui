import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { CoverageSelectionRequest, PlanDto, PriceQuoteRequest, Product } from '../../types/api';

export const selectWizard = (state: RootState) => state.wizard;

/** Turns wizard picks into the API request body (or null if no member yet). */
export const selectPriceRequest = createSelector([selectWizard], (wizard): PriceQuoteRequest | null => {
  if (!wizard.memberId) return null;
  const coverages: CoverageSelectionRequest[] = Object.values(wizard.selections)
    .filter((planCode): planCode is string => planCode !== null)
    .map((planCode) => ({ planCode, coveredTier: wizard.coveredTier }));
  return { memberId: wizard.memberId, coverages };
});

/**
 * Client-side mirror of the server's CoverageRules, for instant feedback.
 * The server re-checks everything (422) — this only saves a round trip.
 */
export function wizardIssues(selections: Record<Product, string | null>, plans: PlanDto[]): string[] {
  const chosen = Object.values(selections)
    .filter((code): code is string => code !== null)
    .map((code) => plans.find((p) => p.planCode === code))
    .filter((plan): plan is PlanDto => plan !== undefined);

  const issues: string[] = [];
  if (chosen.length === 0) issues.push('Select at least one plan.');
  if (chosen.length > 0 && chosen.every((plan) => plan.rider)) {
    issues.push('The Critical Illness rider needs a base plan (AD&D or Hospital Indemnity).');
  }
  return issues;
}
