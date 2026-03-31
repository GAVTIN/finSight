const portfolioService = require('../services/portfolio.service');
const ApiResponse = require('../utils/apiResponse');

const getPortfolio = async (req, res) => {
  const portfolio = await portfolioService.getPortfolio(req.user._id);
  return ApiResponse.success(res, portfolio);
};

const addAsset = async (req, res) => {
  const { symbol, name, category, quantity, buyPrice } = req.body;
  if (!symbol || !name || !quantity || !buyPrice) {
    return ApiResponse.badRequest(res, 'symbol, name, quantity, and buyPrice are required');
  }
  const portfolio = await portfolioService.addAsset(req.user._id, {
    symbol, name, category, quantity, buyPrice,
  });
  return ApiResponse.created(res, portfolio, 'Asset added');
};

const removeAsset = async (req, res) => {
  const portfolio = await portfolioService.removeAsset(req.user._id, req.params.assetId);
  return ApiResponse.success(res, portfolio, 'Asset removed');
};

const getHealthScore = async (req, res) => {
  const result = await portfolioService.getHealthScore(req.user._id);
  return ApiResponse.success(res, result);
};

module.exports = { getPortfolio, addAsset, removeAsset, getHealthScore };
