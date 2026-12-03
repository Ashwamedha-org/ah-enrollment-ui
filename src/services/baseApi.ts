import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { acquireApiToken } from './tokenService';

interface AuthExtraOptions {
  accessToken?: string;
}

/** Plain HTTP layer. '/api' is proxied by Vite (dev) or Front Door/APIM (Azure). */
const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api',
  prepareHeaders: (headers, { extraOptions }) => {
    const { accessToken } = (extraOptions ?? {}) as AuthExtraOptions;
    if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
    headers.set('Accept', 'application/json');
    // One id per call; the backend echoes it and prints it in every log line (cid=...).
    headers.set('X-Correlation-Id', crypto.randomUUID());
    return headers;
  },
});

/**
 * Every RTK Query request passes through here:
 *   1. get an access token from MSAL (cache / silent refresh),
 *   2. attach it as "Authorization: Bearer ...",
 *   3. delegate to fetch.
 * Token failures become a normal RTK Query error instead of an unhandled exception.
 */
const authorizedBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let token: string;
  try {
    token = await acquireApiToken();
  } catch (error) {
    return {
      error: {
        status: 'CUSTOM_ERROR',
        error: error instanceof Error ? error.message : 'Unable to acquire an access token',
      },
    };
  }

  const options: AuthExtraOptions = { ...(extraOptions as object | undefined), accessToken: token };
  return rawBaseQuery(args, api, options);
};

/**
 * One API slice for the whole app. Feature folders add endpoints with injectEndpoints(),
 * so each feature owns its calls but they share one cache, one middleware and one set of tags.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: authorizedBaseQuery,
  tagTypes: ['Me', 'Quote', 'User'],
  endpoints: () => ({}),
});
