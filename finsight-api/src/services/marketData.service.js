const logger = require('../utils/logger');

// Mock price database — simulates 3 independent data sources
// In production, replace with real API calls (Alpha Vantage, NSE, etc.)
const mockPrices = {
  RELIANCE: 2847.30, INFY: 1523.60, TCS: 3812.00, HDFC: 1648.90,
  WIPRO: 521.40, HCLTECH: 1387.20, ICICIBANK: 1052.30, BAJFINANCE: 6834.50,
  NIFTY50: 22514.00, SENSEX: 74339.00,
  'BTC/INR': 7124500, 'ETH/INR': 218400, 'SOL/INR': 14230,
};

// Simulates 3 separate data sources with different latencies and failure rates
const fetchFromSourceA = async (symbols) => {
  await new Promise((r) => setTimeout(r, 80 + Math.random() * 120));
  if (Math.random() < 0.05) throw new Error('Source A: rate limit exceeded');
  return symbols.reduce((acc, sym) => {
    if (mockPrices[sym]) {
      acc[sym] = { price: mockPrices[sym] * (1 + (Math.random() - 0.5) * 0.002), source: 'NSE-Direct' };
    }
    return acc;
  }, {});
};

const fetchFromSourceB = async (symbols) => {
  await new Promise((r) => setTimeout(r, 100 + Math.random() * 200));
  if (Math.random() < 0.08) throw new Error('Source B: connection timeout');
  return symbols.reduce((acc, sym) => {
    if (mockPrices[sym]) {
      acc[sym] = { price: mockPrices[sym] * (1 + (Math.random() - 0.5) * 0.002), source: 'Market-Feed' };
    }
    return acc;
  }, {});
};

const fetchFromSourceC = async (symbols) => {
  await new Promise((r) => setTimeout(r, 50 + Math.random() * 100));
  if (Math.random() < 0.03) throw new Error('Source C: unavailable');
  return symbols.reduce((acc, sym) => {
    if (mockPrices[sym]) {
      acc[sym] = { price: mockPrices[sym] * (1 + (Math.random() - 0.5) * 0.002), source: 'Global-Quote' };
    }
    return acc;
  }, {});
};

// Core: fetches from all 3 sources in parallel using Promise.allSettled (Session 7).
// We use allSettled (not all) because partial results are better than no results —
// if one source is down, we still return prices from the other two.
const fetchMarketPrices = async (symbols) => {
  const results = await Promise.allSettled([
    fetchFromSourceA(symbols),
    fetchFromSourceB(symbols),
    fetchFromSourceC(symbols),
  ]);

  const succeeded = [];
  const failed = [];

  results.forEach((result, i) => {
    const sourceName = ['SourceA', 'SourceB', 'SourceC'][i];
    if (result.status === 'fulfilled') {
      succeeded.push(result.value);
    } else {
      failed.push(sourceName);
      logger.warn(`Market data ${sourceName} failed: ${result.reason.message}`);
    }
  });

  if (succeeded.length === 0) {
    throw new Error('All market data sources failed');
  }

  // Merge: prefer first successful source per symbol, average if multiple
  const merged = {};
  symbols.forEach((sym) => {
    const prices = succeeded.filter((s) => s[sym]).map((s) => s[sym].price);
    const sources = succeeded.filter((s) => s[sym]).map((s) => s[sym].source);
    if (prices.length > 0) {
      merged[sym] = {
        symbol: sym,
        price: parseFloat((prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)),
        change24h: parseFloat(((Math.random() - 0.4) * 5).toFixed(2)),
        sources,
        sourcesDown: failed,
        lastUpdated: new Date().toISOString(),
      };
    }
  });

  return merged;
};

const getAvailableSymbols = () => Object.keys(mockPrices);

module.exports = { fetchMarketPrices, getAvailableSymbols };
