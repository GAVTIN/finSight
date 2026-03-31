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

// --- Market API ---
export const marketApi = createApi({
  reducerPath: 'marketApi',
  baseQuery,
  endpoints: (builder) => ({
    getPrices: builder.query({
      query: (symbols) => `/market/prices?symbols=${symbols}`,
      // Poll every 30s to simulate live feed
      keepUnusedDataFor: 30,
    }),
    getSymbols: builder.query({
      query: () => '/market/symbols',
    }),
  }),
});

export const { useGetPricesQuery, useGetSymbolsQuery } = marketApi;
