import { formatCurrency, formatPercent } from '../../utils/formatters';

export const PriceCard = ({ symbol, price, change24h, sources = [], sourcesDown = [] }) => {
  const isUp = change24h >= 0;
  return (
    <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 hover:shadow-sm transition-shadow">
      <div className="flex justify-between items-start mb-1.5">
        <div>
          <p className="text-sm font-semibold text-gray-900">{symbol}</p>
          <p className="text-xs text-gray-400">{sources[0] || 'Multi-source'}</p>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${isUp ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {formatPercent(change24h)}
        </span>
      </div>
      <p className="text-base font-semibold text-gray-900 font-mono">
        {formatCurrency(price)}
      </p>
      {sourcesDown.length > 0 && (
        <p className="text-xs text-yellow-600 mt-1">⚠ {sourcesDown.length} source(s) down</p>
      )}
    </div>
  );
};

export const LoadingSpinner = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
    <p className="text-sm text-gray-400">{text}</p>
  </div>
);

export const EmptyState = ({ icon = '📭', title = 'Nothing here yet', description = '' }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-2 text-center">
    <span className="text-4xl">{icon}</span>
    <p className="text-sm font-medium text-gray-600">{title}</p>
    {description && <p className="text-xs text-gray-400 max-w-xs">{description}</p>}
  </div>
);

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-center justify-between mb-6">
    <div>
      <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
      {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
    </div>
    {action}
  </div>
);
