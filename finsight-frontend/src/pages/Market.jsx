import { useState } from 'react';
import api from '../utils/axiosInstance';
import { PriceCard, LoadingSpinner, EmptyState, PageHeader } from '../components/ui/index';

const DEFAULT_SYMBOLS = ['RELIANCE', 'INFY', 'TCS', 'HDFC', 'BTC/INR', 'ETH/INR', 'BAJFINANCE', 'WIPRO'];

const Market = () => {
  const [search, setSearch] = useState('');
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const fetchPrices = async (symbols) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/market/prices?symbols=${symbols.join(',')}`);
      setPrices(data.data);
      setLoaded(true);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const symbols = search.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
    if (symbols.length > 0) fetchPrices(symbols);
  };

  // Load defaults on first render
  if (!loaded && !loading) fetchPrices(DEFAULT_SYMBOLS);

  return (
    <div className="p-6">
      <PageHeader title="Market data" subtitle="Live prices from multiple sources" />

      <form onSubmit={handleSearch} className="flex gap-3 mb-6">
        <input
          className="input flex-1"
          placeholder="Search symbols — INFY, TCS, BTC/INR (comma separated)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn-primary">Search</button>
        <button type="button" className="btn-secondary" onClick={() => { setSearch(''); fetchPrices(DEFAULT_SYMBOLS); }}>
          Reset
        </button>
      </form>

      {loading ? (
        <LoadingSpinner text="Fetching prices from multiple sources..." />
      ) : Object.keys(prices).length === 0 ? (
        <EmptyState icon="📉" title="No results" description="Try searching for a valid symbol." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Object.values(prices).map((p) => (
            <PriceCard key={p.symbol} {...p} />
          ))}
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700">
        <strong>How prices work:</strong> Each fetch calls 3 independent data sources in parallel
        using <code className="bg-blue-100 px-1 rounded">Promise.allSettled</code> — prices are
        returned even when individual sources fail, and source badges show which APIs responded.
      </div>
    </div>
  );
};

export default Market;
