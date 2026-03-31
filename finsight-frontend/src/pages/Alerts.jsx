import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  useGetAlertsQuery,
  useCreateAlertMutation,
  useToggleAlertMutation,
  useDeleteAlertMutation,
} from '../features/alerts/alertsApi';
import { LoadingSpinner, EmptyState, PageHeader } from '../components/ui/index';

const CONDITIONS = [
  { value: 'price_above', label: 'Price above' },
  { value: 'price_below', label: 'Price below' },
  { value: 'pnl_above', label: 'P&L % above' },
  { value: 'pnl_below', label: 'P&L % below' },
  { value: 'health_below', label: 'Health score below' },
];

const Toggle = ({ checked, onChange }) => (
  <button
    onClick={onChange}
    className={`w-10 h-5 rounded-full relative transition-colors ${checked ? 'bg-green-500' : 'bg-gray-200'}`}
  >
    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
  </button>
);

const Alerts = () => {
  const { data, isLoading } = useGetAlertsQuery();
  const [createAlert, { isLoading: creating }] = useCreateAlertMutation();
  const [toggleAlert] = useToggleAlertMutation();
  const [deleteAlert] = useDeleteAlertMutation();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    assetSymbol: '', condition: 'price_above', threshold: '',
    channels: { email: true, sms: false, webhook: false },
  });

  const alerts = data?.data || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createAlert({ ...form, threshold: parseFloat(form.threshold) }).unwrap();
      toast.success('Alert created');
      setShowForm(false);
      setForm({ assetSymbol: '', condition: 'price_above', threshold: '', channels: { email: true, sms: false, webhook: false } });
    } catch (err) {
      toast.error(err.data?.message || 'Failed to create alert');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleAlert(id).unwrap();
    } catch {
      toast.error('Failed to toggle alert');
    }
  };

  const handleDelete = async (id, symbol) => {
    if (!window.confirm(`Delete alert for ${symbol}?`)) return;
    try {
      await deleteAlert(id).unwrap();
      toast.success('Alert deleted');
    } catch {
      toast.error('Failed to delete alert');
    }
  };

  return (
    <div className="p-6">
      <PageHeader
        title="Alerts"
        subtitle={`${alerts.length} alert rule${alerts.length !== 1 ? 's' : ''}`}
        action={
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New alert'}
          </button>
        }
      />

      {/* Create form */}
      {showForm && (
        <div className="card mb-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">New alert rule</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">Asset symbol</label>
                <input className="input uppercase" placeholder="BTC/INR"
                  value={form.assetSymbol} onChange={(e) => setForm({ ...form, assetSymbol: e.target.value })} required />
              </div>
              <div>
                <label className="label">Condition</label>
                <select className="input" value={form.condition}
                  onChange={(e) => setForm({ ...form, condition: e.target.value })}>
                  {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Threshold</label>
                <input type="number" step="any" className="input" placeholder="7000000"
                  value={form.threshold} onChange={(e) => setForm({ ...form, threshold: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="label">Notification channels</label>
              <div className="flex gap-4">
                {Object.keys(form.channels).map((ch) => (
                  <label key={ch} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input type="checkbox" checked={form.channels[ch]}
                      onChange={(e) => setForm({ ...form, channels: { ...form.channels, [ch]: e.target.checked } })} />
                    {ch.charAt(0).toUpperCase() + ch.slice(1)}
                  </label>
                ))}
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create alert'}
            </button>
          </form>
        </div>
      )}

      {/* Alerts list */}
      <div className="card p-0 overflow-hidden">
        {isLoading ? (
          <LoadingSpinner />
        ) : alerts.length === 0 ? (
          <div className="p-8">
            <EmptyState icon="🔕" title="No alerts yet" description="Create an alert rule to get notified when conditions are met." />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Asset</th>
                <th className="table-th">Condition</th>
                <th className="table-th">Threshold</th>
                <th className="table-th">Channels</th>
                <th className="table-th">Triggers</th>
                <th className="table-th">Active</th>
                <th className="table-th" />
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a._id} className="hover:bg-gray-50 transition-colors">
                  <td className="table-td font-semibold font-mono">{a.assetSymbol}</td>
                  <td className="table-td text-gray-500 capitalize">{a.condition.replace(/_/g, ' ')}</td>
                  <td className="table-td font-mono">{a.threshold.toLocaleString('en-IN')}</td>
                  <td className="table-td">
                    {Object.entries(a.channels).filter(([, v]) => v).map(([k]) => (
                      <span key={k} className="badge-neutral mr-1">{k}</span>
                    ))}
                  </td>
                  <td className="table-td">{a.triggerCount}</td>
                  <td className="table-td">
                    <Toggle checked={a.isActive} onChange={() => handleToggle(a._id)} />
                  </td>
                  <td className="table-td">
                    <button onClick={() => handleDelete(a._id, a.assetSymbol)}
                      className="text-xs text-red-400 hover:text-red-600 transition-colors">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Alerts;
