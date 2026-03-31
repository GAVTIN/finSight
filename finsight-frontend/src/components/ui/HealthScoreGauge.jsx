import { scoreColor, scoreLabel } from '../../utils/formatters';

const HealthScoreGauge = ({ score = 0, breakdown = {} }) => {
  // 270° arc: circumference of r=52 circle = 326.73, 270° arc = 245.04
  const CIRCUMFERENCE = 245.04;
  const fill = (score / 100) * CIRCUMFERENCE;

  const bars = [
    { label: 'Diversification', value: breakdown.diversification || 0, color: 'bg-green-500' },
    { label: 'Risk balance', value: breakdown.risk || 0, color: 'bg-blue-500' },
    { label: 'Performance', value: breakdown.performance || 0, color: 'bg-purple-500' },
  ];

  return (
    <div className="flex items-center gap-6">
      {/* SVG Gauge */}
      <div className="relative flex-shrink-0">
        <svg width="110" height="110" viewBox="0 0 110 110">
          {/* Track */}
          <circle
            cx="55" cy="55" r="41"
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="10"
            strokeDasharray={`${CIRCUMFERENCE} 326.73`}
            transform="rotate(-225 55 55)"
            strokeLinecap="round"
          />
          {/* Fill */}
          <circle
            cx="55" cy="55" r="41"
            fill="none"
            stroke={score >= 70 ? '#16a34a' : score >= 40 ? '#d97706' : '#dc2626'}
            strokeWidth="10"
            strokeDasharray={`${fill} 326.73`}
            transform="rotate(-225 55 55)"
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.8s ease' }}
          />
          <text x="55" y="50" textAnchor="middle" dominantBaseline="central"
            style={{ fontSize: '22px', fontWeight: 600, fill: '#111827', fontFamily: 'Inter, sans-serif' }}>
            {score}
          </text>
          <text x="55" y="67" textAnchor="middle"
            style={{ fontSize: '11px', fill: '#9ca3af', fontFamily: 'Inter, sans-serif' }}>
            / 100
          </text>
        </svg>
      </div>

      {/* Breakdown bars */}
      <div className="flex-1 space-y-2.5">
        {bars.map(({ label, value, color }) => (
          <div key={label}>
            <div className="flex justify-between mb-1">
              <span className="text-xs text-gray-500">{label}</span>
              <span className="text-xs font-medium text-gray-700">{value}</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${color} rounded-full transition-all duration-700`}
                style={{ width: `${value}%` }}
              />
            </div>
          </div>
        ))}
        <div className="pt-1">
          <span className={`text-xs font-semibold ${scoreColor(score)}`}>
            {scoreLabel(score)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default HealthScoreGauge;
