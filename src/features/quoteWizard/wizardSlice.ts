import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CoverageTier, Product } from '../../types/api';

/**
 * The quote wizard is pure CLIENT state: what the user has picked so far.
 * Prices are never stored here — they always come from POST /api/quotes/price.
 *
 * Steps: 0 Member → 1 AD&D → 2 Critical Illness rider → 3 Hospital Indemnity → 4 Review
 */
export const WIZARD_STEPS = ['Member', 'AD&D', 'Critical Illness', 'Hospital Indemnity', 'Review'] as const;
export const LAST_STEP = WIZARD_STEPS.length - 1;

/** Which product each plan-picking step is for. */
export const STEP_PRODUCT: Partial<Record<number, Product>> = { 1: 'ADD', 2: 'CI', 3: 'HI' };

export interface WizardState {
  step: number;
  employerGroupId: number | null;
  memberId: string | null;
  coveredTier: CoverageTier;
  /** Chosen plan code per product; null = "no coverage for this product". */
  selections: Record<Product, string | null>;
}

export const initialWizardState: WizardState = {
  step: 0,
  employerGroupId: null,
  memberId: null,
  coveredTier: 'SELF',
  selections: { ADD: null, CI: null, HI: null },
};

const clampStep = (step: number) => Math.min(Math.max(step, 0), LAST_STEP);

const wizardSlice = createSlice({
  name: 'wizard',
  initialState: initialWizardState,
  reducers: {
    employerGroupSelected(state, action: PayloadAction<number | null>) {
      if (state.employerGroupId !== action.payload) {
        state.employerGroupId = action.payload;
        state.memberId = null; // members belong to a group
      }
    },
    memberSelected(state, action: PayloadAction<string | null>) {
      state.memberId = action.payload;
    },
    coveredTierSelected(state, action: PayloadAction<CoverageTier>) {
      state.coveredTier = action.payload;
    },
    planSelected(state, action: PayloadAction<{ product: Product; planCode: string | null }>) {
      state.selections[action.payload.product] = action.payload.planCode;
    },
    stepNext(state) {
      state.step = clampStep(state.step + 1);
    },
    stepBack(state) {
      state.step = clampStep(state.step - 1);
    },
    stepChanged(state, action: PayloadAction<number>) {
      state.step = clampStep(action.payload);
    },
    wizardReset() {
      return initialWizardState;
    },
  },
});

export const {
  employerGroupSelected,
  memberSelected,
  coveredTierSelected,
  planSelected,
  stepNext,
  stepBack,
  stepChanged,
  wizardReset,
} = wizardSlice.actions;

export default wizardSlice.reducer;
