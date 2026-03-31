import { createSlice } from '@reduxjs/toolkit';

const token = localStorage.getItem('accessToken');

const initialState = {
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  accessToken: token || null,
  isAuthenticated: !!token,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      console.log('user Details======================:', state);
      const { user, accessToken, refreshToken } = action.payload;
      state.user = user;           // user object includes role from API
      state.accessToken = accessToken;
      state.isAuthenticated = true;
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(user));
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      localStorage.clear();
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
console.log('Current user role in authSlice:', initialState);
