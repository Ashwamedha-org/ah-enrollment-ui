import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { ApiError } from '../../types/api';

export interface DescribedError {
  status: number | string;
  code: string;
  message: string;
  correlationId: string | null;
}

const isApiError = (data: unknown): data is ApiError =>
  typeof data === 'object' && data !== null && 'code' in data && 'message' in data;

const fallbackMessage = (status: number) => {
  if (status === 401) return 'Your session is not valid for this API. Sign out and sign in again.';
  if (status === 403) return 'You do not have permission to do this.';
  if (status === 404) return 'Not found.';
  if (status >= 500) return 'The service had a problem. Try again shortly.';
  return `Request failed (${status}).`;
};

/** Normalises every RTK Query error shape into one thing the UI can show. */
export function describeError(error: FetchBaseQueryError | SerializedError): DescribedError {
  if ('status' in error) {
    if (typeof error.status === 'number') {
      if (isApiError(error.data)) {
        return {
          status: error.status,
          code: error.data.code,
          message: error.data.message,
          correlationId: error.data.correlationId,
        };
      }
      return { status: error.status, code: 'HTTP_ERROR', message: fallbackMessage(error.status), correlationId: null };
    }
    // FETCH_ERROR (network/API down), PARSING_ERROR, TIMEOUT_ERROR, CUSTOM_ERROR (token problems)
    const message =
      error.status === 'FETCH_ERROR' ? 'Cannot reach the quote service. Is it running on port 8081?' : error.error;
    return { status: error.status, code: error.status, message, correlationId: null };
  }
  return { status: 'CLIENT_ERROR', code: error.name ?? 'ERROR', message: error.message ?? 'Unexpected error', correlationId: null };
}
