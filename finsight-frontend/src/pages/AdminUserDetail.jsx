import { useParams, useNavigate } from 'react-router-dom';
import { useGetUserByIdQuery, useUpdateUserRoleMutation } from '../features/admin/adminApi';
import { LoadingSpinner, EmptyState, PageHeader } from '../components/ui/index';
import HealthScoreGauge from '../components/ui/HealthScoreGauge';
import { formatCurrency, formatPercent, formatDate } from '../utils/formatters';
import { calculateHealthScore } from '../utils/healthScore';
import toast from 'react-hot-toast';

// This page is intentionally cache-first.
// RTK Query serves the cached user data (keepUnusedDataFor: 300s)
// if the admin navigates back to a user they already viewed.
// A "Refresh" button allows manual cache invalidation when needed.

const InfoRow = ({ label, value }) => (
  <div className="flex justify-between items-center py-2.5
    border-b border-gray-50 last:border-0">
    <span className="text-xs text-gray-400">{label}</span>
    <span className="text-xs font-medium text-gray-800">{value}</span>
  </div>
);

const AdminUserDetail = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  // RTK Query: served from cache if visited before within 5 minutes.
  // isFetching = true only on first load or manual refetch.
  const {
    data,
    isLoading,
    isFetching,
    refetch,
  } = useGetUserByIdQuery(userId);

  const [updateRole, { isLoading: updatingRole }] = useUpdateUserRoleMutation();

  const user = data?.data?.user;
  const portfolio = data?.data?.portfolio;
  const alerts = data?.data?.alerts || [];
  const assets = portfolio?.assets || [];

  // Calculate health score client-side from cached asset data
  const health = assets.length > 0 ? calculateHealthScore(assets) : null;

  const handleRoleToggle = async () => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      await updateRole({ userId, role: newRole }).unwrap();
      toast.success(`Role updated to ${newRole}`);
    } catch (err) {
      toast.error(err.data?.message || 'Failed to update role');
    }
  };

  if (isLoading) return <LoadingSpinner text="Loading user data..." />;
  if (!user) return (
    <div className="p-6">
      <EmptyState icon="❌" title="User not found" />
    </div>
  );

  return (
    <div className="p-6">
      <PageHeader
        title={user.name}
        subtitle={user.email}
        action={
          <div className="flex items-center gap-2">
            {/* Cache indicator */}
            {!isFetching && (
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                Cached
              </span>
            )}
            <button
              onClick={refetch}
              disabled={isFetching}
              className="btn-secondary text-xs py-1.5">
              {isFetching ? 'Refreshing...' : '↻ Refresh'}
            </button>
            <button
              onClick={() => navigate('/admin/users')}
              className="btn-secondary text-xs py-1.5">
              ← All users
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-4">

        {/* Left column — User info */}
        <div className="space-y-4">

          {/* Profile card */}
          <div className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center
                text-sm font-semibold
                ${user.role === 'admin'
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-blue-100 text-blue-700'}`}>
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full
                  ${user.role === 'admin'
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-gray-100 text-gray-600'}`}>
                  {user.role}
                </span>
              </div>
            </div>

            <InfoRow label="Email" value={user.email} />
            <InfoRow label="Joined" value={formatDate(user.createdAt)} />
            <InfoRow label="Alerts enabled" value={user.alertsEnabled ? 'Yes' : 'No'} />
            <InfoRow label="Alert threshold" value={`Score < ${user.alertThreshold}`} />

            <button
              onClick={handleRoleToggle}
              disabled={updatingRole}
              className={`w-full mt-4 text-sm font-medium py-2 rounded-lg transition-colors
                ${user.role === 'admin'
                  ? 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  : 'bg-purple-50 hover:bg-purple-100 text-purple-700'}`}>
              {updatingRole
                ? 'Updating...'
                : user.role === 'admin'
                  ? 'Demote to user'
                  : 'Promote to admin'}
            </button>
          </div>

          {/* Alert rules */}
          <div className="card">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
              Alert rules ({alerts.length})
            </p>
            {alerts.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-3">No alerts configured</p>
            ) : (
              <div className="space-y-2">
                {alerts.map((a) => (
                  <div key={a._id}
                    className="flex justify-between items-center p-2.5
                      bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-xs font-medium text-gray-800">{a.assetSymbol}</p>
                      <p className="text-xs text-gray-400 capitalize">
                        {a.condition.replace(/_/g, ' ')} {a.threshold}
                      </p>
                    </div>
                    <span className={a.isActive ? 'badge-up' : 'badge-neutral'}>
                      {a.isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Middle + Right columns — Portfolio */}
        <div className="col-span-2 space-y-4">

          {/* Health score */}
          {health && (
            <div className="card">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-4">
                Financial health score
              </p>
              <HealthScoreGauge score={health.score} breakdown={health.breakdown} />
            </div>
          )}

          {/* Assets table */}
          <div className="card p-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                Portfolio ({assets.length} assets)
              </p>
            </div>

            {assets.length === 0 ? (
              <div className="p-8">
                <EmptyState icon="📦" title="No assets in portfolio" />
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-th">Symbol</th>
                    <th className="table-th">Category</th>
                    <th className="table-th text-right">Qty</th>
                    <th className="table-th text-right">Buy price</th>
                    <th className="table-th text-right">Current</th>
                    <th className="table-th text-right">P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((a) => {
                    const pnl = (a.currentPrice - a.buyPrice) * a.quantity;
                    const pnlPct = ((a.currentPrice - a.buyPrice) / a.buyPrice) * 100;
                    return (
                      <tr key={a._id} className="hover:bg-gray-50 transition-colors">
                        <td className="table-td font-semibold font-mono">{a.symbol}</td>
                        <td className="table-td">
                          <span className="badge-neutral capitalize">{a.category}</span>
                        </td>
                        <td className="table-td text-right font-mono text-xs">{a.quantity}</td>
                        <td className="table-td text-right font-mono text-xs">
                          {formatCurrency(a.buyPrice)}
                        </td>
                        <td className="table-td text-right font-mono text-xs">
                          {formatCurrency(a.currentPrice)}
                        </td>
                        <td className="table-td text-right">
                          <div>
                            <span className={pnl >= 0 ? 'badge-up' : 'badge-down'}>
                              {formatPercent(pnlPct)}
                            </span>
                            <p className={`text-xs mt-0.5 font-mono
                              ${pnl >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                              {pnl >= 0 ? '+' : ''}{formatCurrency(pnl)}
                            </p>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUserDetail;
