import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  useGetPortfolioQuery,
  useAddAssetMutation,
  useRemoveAssetMutation,
} from '../features/portfolio/portfolioApi';
import { LoadingSpinner, EmptyState, PageHeader } from '../components/ui/index';
import { formatCurrency, formatPercent } from '../utils/formatters';

const CATEGORIES = ['equity', 'crypto', 'mutualfund', 'etf', 'other'];

const AddAssetModal = ({ onClose }) => {
  const [addAsset, { isLoading }] = useAddAssetMutation();
  const [form, setForm] = useState({
    symbol: '', name: '', category: 'equity', quantity: '', buyPrice: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addAsset({
        ...form,
        symbol: form.symbol.toUpperCase(),
        quantity: parseFloat(form.quantity),
        buyPrice: parseFloat(form.buyPrice),
      }).unwrap();
      toast.success('Asset added to portfolio');
      onClose();
    } catch (err) {
      toast.error(err.data?.message || 'Failed to add asset');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Add asset</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Symbol</label>
              <input className="input uppercase" placeholder="INFY" value={form.symbol}
                onChange={(e) => setForm({ ...form, symbol: e.target.value })} required />
            </div>
            <div>
              <label className="label">Name</label>
              <input className="input" placeholder="Infosys Ltd" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Quantity</label>
              <input type="number" step="0.0001" className="input" placeholder="10"
                value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
            </div>
            <div>
              <label className="label">Buy price (₹)</label>
              <input type="number" step="0.01" className="input" placeholder="1500.00"
                value={form.buyPrice} onChange={(e) => setForm({ ...form, buyPrice: e.target.value })} required />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
              {isLoading ? 'Adding...' : 'Add asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Portfolio = () => {
  const { data, isLoading } = useGetPortfolioQuery();
  const [removeAsset] = useRemoveAssetMutation();
  const [showModal, setShowModal] = useState(false);
  const assets = data?.data?.assets || [];

  const handleRemove = async (assetId, symbol) => {
    if (!window.confirm(`Remove ${symbol} from portfolio?`)) return;
    try {
      await removeAsset(assetId).unwrap();
      toast.success(`${symbol} removed`);
    } catch {
      toast.error('Failed to remove asset');
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title="Portfolio"
        subtitle={`${assets.length} asset${assets.length !== 1 ? 's' : ''}`}
        action={
          <button className="btn-primary" onClick={() => setShowModal(true)}>+ Add asset</button>
        }
      />

      {showModal && <AddAssetModal onClose={() => setShowModal(false)} />}

      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <LoadingSpinner />
        ) : assets.length === 0 ? (
          <div className="p-8">
            <EmptyState icon="📦" title="No assets yet"
              description="Add your first asset to start tracking your portfolio." />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Symbol</th>
                <th className="table-th">Name</th>
                <th className="table-th">Category</th>
                <th className="table-th text-right">Qty</th>
                <th className="table-th text-right">Buy price</th>
                <th className="table-th text-right">Current price</th>
                <th className="table-th text-right">Value</th>
                <th className="table-th text-right">P&amp;L</th>
                <th className="table-th" />
              </tr>
            </thead>
            <tbody>
              {assets.map((a) => {
                const investedVal = a.quantity * a.buyPrice;
                const currentVal = a.quantity * a.currentPrice;
                const pnl = currentVal - investedVal;
                const pnlPct = investedVal > 0 ? (pnl / investedVal) * 100 : 0;
                return (
                  <tr key={a._id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-td font-semibold font-mono">{a.symbol}</td>
                    <td className="table-td text-gray-500">{a.name}</td>
                    <td className="table-td">
                      <span className="badge-neutral capitalize">{a.category}</span>
                    </td>
                    <td className="table-td text-right font-mono">{a.quantity}</td>
                    <td className="table-td text-right font-mono">{formatCurrency(a.buyPrice)}</td>
                    <td className="table-td text-right font-mono">{formatCurrency(a.currentPrice)}</td>
                    <td className="table-td text-right font-mono font-medium">{formatCurrency(currentVal)}</td>
                    <td className="table-td text-right">
                      <span className={pnl >= 0 ? 'badge-up' : 'badge-down'}>
                        {formatPercent(pnlPct)}
                      </span>
                    </td>
                    <td className="table-td">
                      <button onClick={() => handleRemove(a._id, a.symbol)}
                        className="text-xs text-red-400 hover:text-red-600 transition-colors">Remove</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Portfolio;
