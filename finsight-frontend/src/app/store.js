import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import authReducer from '../features/auth/authSlice';
import { authApi } from '../features/auth/authApi';
import { portfolioApi } from '../features/portfolio/portfolioApi';
import { marketApi } from '../features/market/marketApi';
import { alertsApi } from '../features/alerts/alertsApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [portfolioApi.reducerPath]: portfolioApi.reducer,
    [marketApi.reducerPath]: marketApi.reducer,
    [alertsApi.reducerPath]: alertsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      portfolioApi.middleware,
      marketApi.middleware,
      alertsApi.middleware
    ),
});

setupListeners(store.dispatch);
export default store;
