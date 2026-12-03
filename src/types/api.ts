/** TypeScript mirrors of quote-service DTOs (org.ashwamedha.quote.api.dto). */

export type Role = 'USER' | 'ADMIN' | 'UNDERWRITER' | 'BROKER';
export type Product = 'ADD' | 'CI' | 'HI';
export type CoverageTier = 'SELF' | 'SPOUSE' | 'CHILD' | 'FAMILY';
export type QuoteStatus = 'IN_PROGRESS' | 'PRICED' | 'BOUND' | 'EXPIRED';

export interface MeResponse {
  userId: string;
  entraOid: string;
  email: string;
  displayName: string;
  status: string;
  roles: Role[];
  permissions: string[];
}

export interface PlanDto {
  planCode: string;
  product: Product;
  tier: string;
  displayName: string;
  rider: boolean;
}

export interface EmployerGroupDto {
  employerGroupId: number;
  legalName: string;
  stateCode: string;
  region: string;
  employeeCount: number;
}

export interface MemberDto {
  memberId: string;
  firstName: string;
  lastName: string;
  dob: string; // ISO date
  stateCode: string;
  status: string;
}

export interface CoverageSelectionRequest {
  planCode: string;
  coveredTier: CoverageTier;
}

export interface PriceQuoteRequest {
  memberId: string;
  coverages: CoverageSelectionRequest[];
}

export interface QuoteLineDto {
  planCode: string;
  coveredTier: CoverageTier;
  rateId: number;
  baseMonthlyRate: number;
  monthlyPremium: number;
}

export interface PricedQuoteResponse {
  memberId: string;
  employerGroupId: number;
  memberAge: number;
  stateCode: string;
  lines: QuoteLineDto[];
  totalMonthlyPremium: number;
}

export interface QuoteResponse {
  quoteId: string;
  employerGroupId: number;
  memberId: string;
  status: QuoteStatus;
  lines: QuoteLineDto[];
  totalMonthlyPremium: number;
  createdBy: string;
  createdAt: string;
  expiresAt: string;
}

export interface AdminUserDto {
  userId: string;
  email: string;
  displayName: string;
  status: string;
  lastLoginAt: string | null;
  roles: Role[];
}

/** Uniform error body from ApiExceptionMappers. */
export interface ApiError {
  code: string;
  message: string;
  correlationId: string | null;
}
