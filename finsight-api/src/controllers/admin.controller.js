const User = require('../models/user.model');
const Portfolio = require('../models/portfolio.model');
const Alert = require('../models/alert.model');
const ApiResponse = require('../utils/apiResponse');

// GET /api/v1/admin/users — list all users
const getAllUsers = async (req, res) => {
  const users = await User.find({})
    .select('-password')
    .sort({ createdAt: -1 });
  return ApiResponse.success(res, users);
};

// GET /api/v1/admin/users/:id — get single user with portfolio
const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return ApiResponse.notFound(res, 'User not found');

  const portfolio = await Portfolio.findOne({ user: req.params.id });
  const alerts = await Alert.find({ user: req.params.id });

  return ApiResponse.success(res, { user, portfolio, alerts });
};

// PATCH /api/v1/admin/users/:id/role — promote or demote user
const updateUserRole = async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    return ApiResponse.badRequest(res, 'role must be "user" or "admin"');
  }

  // Prevent admin from demoting themselves
  if (req.params.id === req.user._id.toString()) {
    return ApiResponse.badRequest(res, 'You cannot change your own role');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true }
  ).select('-password');

  if (!user) return ApiResponse.notFound(res, 'User not found');
  return ApiResponse.success(res, user, `User role updated to ${role}`);
};

// DELETE /api/v1/admin/users/:id — delete a user and their data
const deleteUser = async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    return ApiResponse.badRequest(res, 'You cannot delete your own account');
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return ApiResponse.notFound(res, 'User not found');

  // Cascade delete portfolio and alerts
  await Portfolio.findOneAndDelete({ user: req.params.id });
  await Alert.deleteMany({ user: req.params.id });

  return ApiResponse.success(res, {}, 'User and all associated data deleted');
};

// GET /api/v1/admin/stats — platform overview
const getStats = async (req, res) => {
  const [totalUsers, totalAlerts, totalPortfolios] = await Promise.all([
    User.countDocuments(),
    Alert.countDocuments(),
    Portfolio.countDocuments(),
  ]);

  const adminCount = await User.countDocuments({ role: 'admin' });
  const activeAlerts = await Alert.countDocuments({ isActive: true });

  return ApiResponse.success(res, {
    totalUsers,
    adminCount,
    regularUsers: totalUsers - adminCount,
    totalPortfolios,
    totalAlerts,
    activeAlerts,
  });
};

module.exports = { getAllUsers, getUserById, updateUserRole, deleteUser, getStats };