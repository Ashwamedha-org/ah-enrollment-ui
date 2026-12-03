import { baseApi } from '../../services/baseApi';
import type { EmployerGroupDto, MemberDto, PlanDto } from '../../types/api';

/** Read-only reference data. Cached longer because it rarely changes. */
export const referenceApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPlans: build.query<PlanDto[], void>({
      query: () => '/plans',
      keepUnusedDataFor: 3600,
    }),
    getEmployerGroups: build.query<EmployerGroupDto[], void>({
      query: () => '/employer-groups',
      keepUnusedDataFor: 600,
    }),
    getGroupMembers: build.query<MemberDto[], number>({
      query: (employerGroupId) => `/employer-groups/${employerGroupId}/members`,
    }),
  }),
});

export const { useGetPlansQuery, useGetEmployerGroupsQuery, useGetGroupMembersQuery } = referenceApi;
