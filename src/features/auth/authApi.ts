import { baseApi } from '../../services/baseApi';
import type { MeResponse } from '../../types/api';

/**
 * GET /api/me — the server's view of the caller: roles (from the validated token),
 * DB status (ACTIVE/DISABLED) and effective permissions. The UI trusts THIS for
 * role-based rendering, not anything it decodes itself.
 */
export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<MeResponse, void>({
      query: () => '/me',
      providesTags: ['Me'],
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useGetMeQuery } = authApi;
