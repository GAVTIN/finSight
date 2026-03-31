const { fetchMarketPrices, getAvailableSymbols } = require('../services/marketData.service');
const ApiResponse = require('../utils/apiResponse');

const getPrices = async (req, res) => {
  const rawSymbols = req.query.symbols || '';
  const symbols = rawSymbols
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  if (symbols.length === 0) {
    return ApiResponse.badRequest(res, 'Provide at least one symbol via ?symbols=INFY,TCS');
  }
  if (symbols.length > 20) {
    return ApiResponse.badRequest(res, 'Max 20 symbols per request');
  }

  const prices = await fetchMarketPrices(symbols);
  return ApiResponse.success(res, prices);
};

const getSymbols = async (req, res) => {
  return ApiResponse.success(res, { symbols: getAvailableSymbols() });
};

module.exports = { getPrices, getSymbols };
