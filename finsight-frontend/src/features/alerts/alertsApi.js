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

export const alertsApi = createApi({
  reducerPath: 'alertsApi',
  baseQuery,
  tagTypes: ['Alerts'],
  endpoints: (builder) => ({
    getAlerts: builder.query({
      query: () => '/alerts',
      providesTags: ['Alerts'],
    }),
    createAlert: builder.mutation({
      query: (body) => ({ url: '/alerts', method: 'POST', body }),
      invalidatesTags: ['Alerts'],
    }),
    toggleAlert: builder.mutation({
      query: (id) => ({ url: `/alerts/${id}/toggle`, method: 'PATCH' }),
      invalidatesTags: ['Alerts'],
    }),
    deleteAlert: builder.mutation({
      query: (id) => ({ url: `/alerts/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Alerts'],
    }),
  }),
});

export const {
  useGetAlertsQuery,
  useCreateAlertMutation,
  useToggleAlertMutation,
  useDeleteAlertMutation,
} = alertsApi;
