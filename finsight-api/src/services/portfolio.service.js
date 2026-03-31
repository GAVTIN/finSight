const Portfolio = require('../models/portfolio.model');
const { fetchMarketPrices } = require('./marketData.service');
const { calculateHealthScore } = require('./healthScore.service');

const getPortfolio = async (userId) => {
  let portfolio = await Portfolio.findOne({ user: userId });
  if (!portfolio) {
    portfolio = await Portfolio.create({ user: userId, assets: [] });
  }

  if (portfolio.assets.length > 0) {
    const symbols = [...new Set(portfolio.assets.map((a) => a.symbol))];
    const prices = await fetchMarketPrices(symbols);

    portfolio.assets.forEach((asset) => {
      if (prices[asset.symbol]) {
        asset.currentPrice = prices[asset.symbol].price;
        asset.lastUpdated = new Date();
      }
    });

    await portfolio.save();
  }

  return portfolio;
};

const addAsset = async (userId, assetData) => {
  let portfolio = await Portfolio.findOne({ user: userId });
  if (!portfolio) {
    portfolio = await Portfolio.create({ user: userId, assets: [] });
  }

  // Fetch current price on add
  const prices = await fetchMarketPrices([assetData.symbol]);
  const currentPrice = prices[assetData.symbol]?.price || assetData.buyPrice;

  portfolio.assets.push({ ...assetData, currentPrice });
  await portfolio.save();
  return portfolio;
};

const removeAsset = async (userId, assetId) => {
  const portfolio = await Portfolio.findOne({ user: userId });
  if (!portfolio) throw Object.assign(new Error('Portfolio not found'), { statusCode: 404 });

  const assetIndex = portfolio.assets.findIndex((a) => a._id.toString() === assetId);
  if (assetIndex === -1) throw Object.assign(new Error('Asset not found'), { statusCode: 404 });

  portfolio.assets.splice(assetIndex, 1);
  await portfolio.save();
  return portfolio;
};

const getHealthScore = async (userId) => {
  const portfolio = await getPortfolio(userId);
  return calculateHealthScore(portfolio.assets);
};

module.exports = { getPortfolio, addAsset, removeAsset, getHealthScore };
