import { baseApi } from '../../services/baseApi';
import type { AdminUserDto } from '../../types/api';

export const adminApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listUsers: build.query<AdminUserDto[], void>({
      query: () => '/admin/users',
      providesTags: ['User'],
    }),
  }),
});

export const { useListUsersQuery } = adminApi;
