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

// --- Portfolio API ---
export const portfolioApi = createApi({
  reducerPath: 'portfolioApi',
  baseQuery,
  tagTypes: ['Portfolio', 'HealthScore'],
  endpoints: (builder) => ({
    getPortfolio: builder.query({
      query: () => '/portfolio',
      providesTags: ['Portfolio'],
    }),
    getHealthScore: builder.query({
      query: () => '/portfolio/health-score',
      providesTags: ['HealthScore'],
    }),
    addAsset: builder.mutation({
      query: (body) => ({ url: '/portfolio/asset', method: 'POST', body }),
      invalidatesTags: ['Portfolio', 'HealthScore'],
    }),
    removeAsset: builder.mutation({
      query: (assetId) => ({ url: `/portfolio/asset/${assetId}`, method: 'DELETE' }),
      invalidatesTags: ['Portfolio', 'HealthScore'],
    }),
  }),
});

export const {
  useGetPortfolioQuery,
  useGetHealthScoreQuery,
  useAddAssetMutation,
  useRemoveAssetMutation,
} = portfolioApi;
