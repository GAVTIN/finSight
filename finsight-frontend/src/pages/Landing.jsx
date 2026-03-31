import { Link } from 'react-router-dom';

const features = [
  {
    icon: '📊',
    title: 'Health Score',
    desc: 'Algorithmic 0–100 score across diversification, risk balance, and performance.',
    color: 'bg-green-50',
  },
  {
    icon: '⚡',
    title: 'Multi-source prices',
    desc: 'Parallel fetching via Promise.allSettled — prices even when sources fail.',
    color: 'bg-blue-50',
  },
  {
    icon: '🔔',
    title: 'Smart alerts',
    desc: 'Cron-scheduled checks dispatch email, SMS, and webhook notifications.',
    color: 'bg-purple-50',
  },
];

const Landing = () => (
  <div className="min-h-screen bg-white">
    {/* Nav */}
    <nav className="border-b border-gray-100 px-6 py-4 flex justify-between items-center max-w-6xl mx-auto">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 bg-green-100 rounded-lg flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1.5 10L5 6L7.5 8.5L12 3" stroke="#16a34a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="font-semibold text-gray-900">FinSight</span>
      </div>
      <div className="flex items-center gap-6">
        <a href="https://github.com" target="_blank" rel="noreferrer" className="text-sm text-gray-500 hover:text-gray-800 transition-colors">GitHub</a>
        <Link to="/login" className="text-sm text-gray-500 hover:text-gray-800 transition-colors">Login</Link>
        <Link to="/register" className="btn-primary">Get started</Link>
      </div>
    </nav>

    {/* Hero */}
    <section className="max-w-3xl mx-auto text-center px-6 pt-24 pb-20">
      <span className="inline-block text-xs font-medium text-green-700 bg-green-50 border border-green-100 px-3 py-1 rounded-full mb-6">
        Open source · Node.js + React + Redux Toolkit
      </span>
      <h1 className="text-4xl font-semibold text-gray-900 leading-tight mb-5">
        Your Financial Health,<br />Monitored in Real Time
      </h1>
      <p className="text-base text-gray-500 max-w-xl mx-auto mb-10 leading-relaxed">
        Track stocks, crypto, and mutual funds. Get a live Financial Health Score
        and smart threshold alerts across email, SMS, and webhooks.
      </p>
      <div className="flex gap-3 justify-center">
        <Link to="/register" className="btn-primary text-base px-6 py-3">Get started free</Link>
        <a href="https://github.com" target="_blank" rel="noreferrer"
          className="btn-secondary text-base px-6 py-3">View on GitHub</a>
      </div>
    </section>

    {/* Features */}
    <section className="max-w-4xl mx-auto px-6 pb-24">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map(({ icon, title, desc, color }) => (
          <div key={title} className="border border-gray-100 rounded-xl p-6 hover:shadow-sm transition-shadow">
            <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center text-xl mb-4`}>
              {icon}
            </div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">{title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Footer */}
    <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
      Built by{' '}
      <a href="https://twitter.com/TheDevWhoShips" target="_blank" rel="noreferrer"
        className="text-green-600 hover:underline">@TheDevWhoShips
      </a>{' '}· FinSight is open source
    </footer>
  </div>
);

export default Landing;
