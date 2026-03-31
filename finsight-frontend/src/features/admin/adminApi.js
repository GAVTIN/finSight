import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('accessToken');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery,
  tagTypes: ['AdminUsers', 'AdminUserDetail', 'AdminStats'],
  endpoints: (builder) => ({

    getStats: builder.query({
      query: () => '/admin/stats',
      providesTags: ['AdminStats'],
    }),

    getAllUsers: builder.query({
      query: () => '/admin/users',
      providesTags: ['AdminUsers'],
    }),

    // Individual user detail is cached by userId as the tag id.
    // RTK Query keeps this in cache — revisiting the same user
    // does NOT trigger a new API call (keepUnusedDataFor: 300 = 5 min).
    getUserById: builder.query({
      query: (userId) => `/admin/users/${userId}`,
      providesTags: (result, error, userId) => [
        { type: 'AdminUserDetail', id: userId },
      ],
      keepUnusedDataFor: 300, // cache for 5 minutes per user
    }),

    updateUserRole: builder.mutation({
      query: ({ userId, role }) => ({
        url: `/admin/users/${userId}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: (result, error, { userId }) => [
        'AdminUsers',
        'AdminStats',
        { type: 'AdminUserDetail', id: userId },
      ],
    }),

    deleteUser: builder.mutation({
      query: (userId) => ({
        url: `/admin/users/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminUsers', 'AdminStats'],
    }),
  }),
});

export const {
  useGetStatsQuery,
  useGetAllUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserRoleMutation,
  useDeleteUserMutation,
} = adminApi;