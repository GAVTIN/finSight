const authService = require('../services/auth.service');
const ApiResponse = require('../utils/apiResponse');

const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return ApiResponse.badRequest(res, 'Name, email, and password are required');
  }
  const result = await authService.registerUser({ name, email, password });
  return ApiResponse.created(res, result, 'Registration successful');
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return ApiResponse.badRequest(res, 'Email and password are required');
  }
  const result = await authService.loginUser({ email, password });
  return ApiResponse.success(res, result, 'Login successful');
};

const refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return ApiResponse.badRequest(res, 'Refresh token required');
  const result = await authService.refreshAccessToken(refreshToken);
  return ApiResponse.success(res, result, 'Token refreshed');
};

const getMe = async (req, res) => {
  return ApiResponse.success(res, {
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,          // add this
    alertThreshold: req.user.alertThreshold,
    alertsEnabled: req.user.alertsEnabled,
    notificationChannels: req.user.notificationChannels,
  });
};

module.exports = { register, login, refresh, getMe };
