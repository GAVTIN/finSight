import useAuth from '../hooks/useAuth';
import HealthScoreGauge from '../components/ui/HealthScoreGauge';
import { PriceCard, LoadingSpinner, EmptyState } from '../components/ui/index';
import { useGetHealthScoreQuery, useGetPortfolioQuery } from '../features/portfolio/portfolioApi';
import { useGetAlertsQuery } from '../features/alerts/alertsApi';
import { formatCurrency, formatPercent } from '../utils/formatters';

const MetricCard = ({ label, value, sub, subColor = 'text-green-600' }) => (
  <div className="bg-gray-50 rounded-xl p-4">
    <p className="text-xs text-gray-400 mb-1">{label}</p>
    <p className="text-xl font-semibold text-gray-900">{value}</p>
    {sub && <p className={`text-xs font-medium mt-1 ${subColor}`}>{sub}</p>}
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();

  const { data: scoreData, isLoading: scoreLoading } = useGetHealthScoreQuery();
  const { data: portfolioData, isLoading: portfolioLoading } = useGetPortfolioQuery();
  const { data: alertsData } = useGetAlertsQuery();

  const health = scoreData?.data;
  const assets = portfolioData?.data?.assets || [];
  const alerts = alertsData?.data || [];

  const totalCurrent = health?.meta?.totalCurrentValue || 0;
  const totalPnl = health?.meta?.totalPnl || 0;
  const totalPnlPct = health?.meta?.totalPnlPercent || 0;
  const triggeredAlerts = alerts.filter((a) => a.lastTriggered).length;

  const SYMBOLS = assets.length > 0
    ? [...new Set(assets.map((a) => a.symbol))].slice(0, 6)
    : ['RELIANCE', 'INFY', 'TCS', 'HDFC'];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">
            Good morning, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-400">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" />
          Markets open
        </span>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <MetricCard
          label="Health score"
          value={scoreLoading ? '—' : `${health?.score ?? 0} / 100`}
          sub={health?.score >= 70 ? 'Healthy ↑' : health?.score >= 40 ? 'Fair' : 'At risk ↓'}
          subColor={health?.score >= 70 ? 'text-green-600' : health?.score >= 40 ? 'text-yellow-600' : 'text-red-500'}
        />
        <MetricCard
          label="Portfolio value"
          value={portfolioLoading ? '—' : formatCurrency(totalCurrent)}
          sub={totalPnlPct !== 0 ? formatPercent(totalPnlPct) + ' total' : 'No change'}
        />
        <MetricCard
          label="Total P&L"
          value={formatCurrency(totalPnl)}
          sub="Unrealized"
          subColor={totalPnl >= 0 ? 'text-green-600' : 'text-red-500'}
        />
        <MetricCard
          label="Active alerts"
          value={alerts.length}
          sub={triggeredAlerts > 0 ? `${triggeredAlerts} triggered` : 'None triggered'}
          subColor={triggeredAlerts > 0 ? 'text-orange-500' : 'text-gray-400'}
        />
      </div>

      {/* Health gauge + Price feed */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="card">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-4">Financial health score</p>
          {scoreLoading ? (
            <LoadingSpinner text="Calculating score..." />
          ) : (
            <HealthScoreGauge score={health?.score ?? 0} breakdown={health?.breakdown ?? {}} />
          )}
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-3">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Live price feed</p>
            <span className="badge-up">Live</span>
          </div>
          <LivePriceFeed symbols={SYMBOLS} />
        </div>
      </div>

      {/* Recent alerts */}
      <div className="card">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Recent alerts</p>
        {alerts.length === 0 ? (
          <EmptyState icon="🔔" title="No alerts configured" description="Set up alerts from the Alerts page." />
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-th">Asset</th>
                <th className="table-th">Condition</th>
                <th className="table-th">Channel</th>
                <th className="table-th">Status</th>
                <th className="table-th">Triggered</th>
              </tr>
            </thead>
            <tbody>
              {alerts.slice(0, 5).map((a) => (
                <tr key={a._id}>
                  <td className="table-td font-medium">{a.assetSymbol}</td>
                  <td className="table-td text-gray-500">{a.condition.replace(/_/g, ' ')} {a.threshold}</td>
                  <td className="table-td">
                    {Object.entries(a.channels).filter(([, v]) => v).map(([k]) => (
                      <span key={k} className="badge-neutral mr-1">{k}</span>
                    ))}
                  </td>
                  <td className="table-td">
                    {a.lastTriggered
                      ? <span className="badge-up">Triggered</span>
                      : <span className="badge-neutral">{a.isActive ? 'Watching' : 'Paused'}</span>
                    }
                  </td>
                  <td className="table-td text-gray-400 text-xs">
                    {a.lastTriggered ? new Date(a.lastTriggered).toLocaleTimeString('en-IN') : '—'}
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

// Fetches prices directly for the dashboard live feed
const LivePriceFeed = ({ symbols }) => {
  const { data, isLoading } = useGetPortfolioQuery();
  const assets = data?.data?.assets || [];

  if (isLoading) return <LoadingSpinner text="Fetching prices..." />;
  if (assets.length === 0) {
    return (
      <EmptyState icon="📈" title="No assets yet" description="Add assets to your portfolio to see live prices." />
    );
  }

  return (
    <div className="space-y-2">
      {assets.slice(0, 5).map((a) => {
        const change = ((a.currentPrice - a.buyPrice) / a.buyPrice) * 100;
        return (
          <div key={a._id} className="flex justify-between items-center p-2.5 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm font-semibold text-gray-900">{a.symbol}</p>
              <p className="text-xs text-gray-400">{a.category}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900 font-mono">{formatCurrency(a.currentPrice)}</p>
              <span className={change >= 0 ? 'badge-up' : 'badge-down'}>{formatPercent(change)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Dashboard;
