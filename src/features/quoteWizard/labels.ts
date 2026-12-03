import type { CoverageTier, Product } from '../../types/api';

export const PRODUCT_LABEL: Record<Product, string> = {
  ADD: 'Accidental Death & Dismemberment',
  CI: 'Critical Illness rider',
  HI: 'Hospital Indemnity',
};

export const TIER_OPTIONS: { value: CoverageTier; label: string }[] = [
  { value: 'SELF', label: 'Employee only' },
  { value: 'SPOUSE', label: 'Employee + spouse' },
  { value: 'CHILD', label: 'Employee + child(ren)' },
  { value: 'FAMILY', label: 'Family' },
];
