const Alert = require('../models/alert.model');
const ApiResponse = require('../utils/apiResponse');

const getAlerts = async (req, res) => {
  const alerts = await Alert.find({ user: req.user._id }).sort({ createdAt: -1 });
  return ApiResponse.success(res, alerts);
};

const createAlert = async (req, res) => {
  const { assetSymbol, condition, threshold, channels } = req.body;
  if (!assetSymbol || !condition || threshold === undefined) {
    return ApiResponse.badRequest(res, 'assetSymbol, condition, and threshold are required');
  }

  const alert = await Alert.create({
    user: req.user._id,
    assetSymbol,
    condition,
    threshold,
    channels: channels || { email: true, sms: false, webhook: false },
  });

  return ApiResponse.created(res, alert, 'Alert created');
};

const toggleAlert = async (req, res) => {
  const alert = await Alert.findOne({ _id: req.params.id, user: req.user._id });
  if (!alert) return ApiResponse.notFound(res, 'Alert not found');

  alert.isActive = !alert.isActive;
  await alert.save();
  return ApiResponse.success(res, alert, `Alert ${alert.isActive ? 'activated' : 'paused'}`);
};

const deleteAlert = async (req, res) => {
  const alert = await Alert.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!alert) return ApiResponse.notFound(res, 'Alert not found');
  return ApiResponse.success(res, {}, 'Alert deleted');
};

module.exports = { getAlerts, createAlert, toggleAlert, deleteAlert };
