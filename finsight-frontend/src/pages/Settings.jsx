import { useState } from 'react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import api from '../utils/axiosInstance';
import { PageHeader } from '../components/ui/index';

const Settings = () => {
  const { user } = useAuth();
  const [threshold, setThreshold] = useState(user?.alertThreshold ?? 50);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch('/auth/me', { alertThreshold: threshold });
      toast.success('Settings saved');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-xl">
      <PageHeader title="Settings" subtitle="Manage your account and notification preferences" />

      {/* Profile */}
      <div className="card mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Profile</h3>
        <div className="space-y-3">
          <div>
            <label className="label">Name</label>
            <input className="input" value={user?.name || ''} readOnly />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" value={user?.email || ''} readOnly />
          </div>
        </div>
      </div>

      {/* Alert threshold */}
      <div className="card mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-1">Health score alert threshold</h3>
        <p className="text-xs text-gray-400 mb-4">Get notified when your health score drops below this value.</p>
        <div className="flex items-center gap-4">
          <input type="range" min="0" max="100" value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="flex-1 accent-green-600" />
          <span className="text-sm font-semibold text-gray-800 w-10 text-right">{threshold}</span>
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>0 — At risk</span>
          <span>50 — Fair</span>
          <span>100 — Healthy</span>
        </div>
        <button className="btn-primary mt-4" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save settings'}
        </button>
      </div>

      {/* Danger zone */}
      <div className="card border-red-100">
        <h3 className="text-sm font-semibold text-red-600 mb-2">Danger zone</h3>
        <p className="text-xs text-gray-400 mb-3">Permanently delete your account and all associated data.</p>
        <button className="btn-danger">Delete account</button>
      </div>
    </div>
  );
};

export default Settings;
