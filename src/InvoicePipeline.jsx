import React, { useState, useEffect } from 'react';

// ============================================================================
// SAMPLE DATA GENERATOR
// ============================================================================

const generateSampleData = () => {
  const segments = ['Enterprise', 'Mid-Market', 'SMB'];
  const companies = {
    Enterprise: ['TechCorp Inc', 'Global Solutions Ltd', 'Enterprise Pro', 'Fortune 500 Co', 'Mega Corp'],
    'Mid-Market': ['Growth Tech', 'Rising Star Inc', 'Scale Up Co', 'Future Systems', 'NextGen Ltd'],
    SMB: ['Local Business', 'Startup Hub', 'Small Ventures', 'Quick Growth', 'Micro Co']
  };

  const stageData = {
    Draft: { count: 156, avgAmount: 5200, rate: 87 },
    Sent: { count: 135, avgAmount: 5400, rate: 92 },
    Viewed: { count: 124, avgAmount: 5600, rate: 78 },
    'Partial Payment': { count: 97, avgAmount: 5800, rate: 81 },
    'Paid in Full': { count: 79, avgAmount: 5900, rate: null },
    Overdue: { count: 18, avgAmount: 4200, rate: null }
  };

  const invoices = {};
  Object.entries(stageData).forEach(([stage, data]) => {
    invoices[stage] = Array.from({ length: Math.min(data.count, 8) }, (_, i) => ({
      id: `INV-${stage.substring(0, 3).toUpperCase()}-${String(i + 1).padStart(4, '0')}`,
      company: companies[segments[Math.floor(Math.random() * 3)]],
      segment: segments[Math.floor(Math.random() * 3)],
      amount: Math.floor(data.avgAmount * (0.7 + Math.random() * 0.6)),
      daysInStage: Math.floor(Math.random() * 60) + 1
    }));
  });

  return { stageData, invoices };
};

// ============================================================================
// ANIMATED PARTICLE COMPONENT
// ============================================================================

const AnimatedParticles = ({ fromStage, toStage }) => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const generateParticles = () => {
      return Array.from({ length: 8 }, (_, i) => ({
        id: Math.random(),
        delay: i * 0.15,
        duration: 3
      }));
    };
    setParticles(generateParticles());

    const interval = setInterval(() => {
      setParticles(generateParticles());
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden" style={{ zIndex: 1 }}>
      <defs>
        <linearGradient id="particleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="1" />
          <stop offset="100%" stopColor="#1e40af" stopOpacity="0" />
        </linearGradient>
      </defs>
      {particles.map(particle => (
        <circle
          key={particle.id}
          cx="0"
          cy="0"
          r="3"
          fill="url(#particleGradient)"
          style={{
            animation: `flowParticle ${particle.duration}s ease-in-out ${particle.delay}s infinite`,
            transformOrigin: '0 0'
          }}
        />
      ))}
      <style>{`
        @keyframes flowParticle {
          0% {
            transform: translateX(0) translateY(0);
            opacity: 1;
          }
          50% {
            opacity: 0.6;
          }
          100% {
            transform: translateX(100%) translateY(-2px);
            opacity: 0;
          }
        }
      `}</style>
    </svg>
  );
};

// ============================================================================
// STAGE BOX COMPONENT
// ============================================================================

const StageBox = ({ stage, data, invoices, isOverdue, index, isExpanded, onExpand, segment, dateRange }) => {
  const width = Math.max((data.count / 156) * 100, 15);
  const bgColor = isOverdue
    ? 'from-orange-50 to-orange-100 border-orange-200'
    : `from-blue-${50 - index * 10} to-blue-${100 - index * 10} border-blue-${200 - index * 10}`;

  const textColor = isOverdue ? 'text-orange-700' : 'text-blue-700';
  const accentColor = isOverdue ? 'text-orange-600' : 'text-blue-600';

  const filteredInvoices = invoices[stage].filter(inv =>
    segment === 'All' ? true : inv.segment === segment
  );

  return (
    <div
      key={stage}
      className={`relative h-40 rounded-lg border-2 transition-all duration-300 animate-fadeInUp`}
      style={{
        width: `${width}%`,
        minWidth: '80px',
        animationDelay: `${index * 0.15}s`,
        background: isOverdue
          ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'
          : `linear-gradient(135deg, ${['#f0f9ff', '#e0f2fe', '#cffafe', '#a5f3fc'][index]} 0%, ${['#e0f2fe', '#bae6fd', '#7dd3fc', '#67e8f9'][index]} 100%)`
      }}
      onClick={() => onExpand(stage)}
    >
      <AnimatedParticles />

      {/* Content */}
      <div className="relative h-full p-3 flex flex-col justify-between cursor-pointer hover:shadow-lg transition-shadow z-10">
        <div>
          <h3 className={`text-sm font-semibold ${textColor}`}>{stage}</h3>
          <div className={`text-xs opacity-75 ${textColor} mt-1`}>
            Click to expand
          </div>
        </div>

        <div>
          <div className={`text-2xl font-bold ${accentColor}`}>
            {filteredInvoices.length || data.count}
          </div>
          <div className={`text-xs ${textColor} opacity-75`}>
            ${(filteredInvoices.length ? filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0) / 1000 : data.count * data.avgAmount / 1000).toFixed(0)}k
          </div>

          {data.rate && (
            <div className={`text-xs font-medium ${accentColor} mt-1`}>
              {data.rate}% to next
            </div>
          )}
        </div>
      </div>

      {/* Expand Indicator */}
      {isExpanded && (
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white rounded-full shadow-md border-2 border-blue-400"></div>
      )}
    </div>
  );
};

// ============================================================================
// EXPANDED INVOICE TABLE
// ============================================================================

const ExpandedStageTable = ({ stage, invoices, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-96 overflow-hidden flex flex-col animate-fadeInScale">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-blue-900">{stage} Invoices</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-light"
          >
            Ã
          </button>
        </div>

        {/* Table */}
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Invoice ID</th>
                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Company</th>
                <th className="px-4 py-3 text-left text-gray-700 font-semibold">Segment</th>
                <th className="px-4 py-3 text-right text-gray-700 font-semibold">Amount</th>
                <th className="px-4 py-3 text-right text-gray-700 font-semibold">Days in Stage</th>
              </tr>
            </thead>
            <tbody>
              {invoices[stage]?.map((inv, i) => (
                <tr key={i} className="border-b hover:bg-blue-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-blue-600">{inv.id}</td>
                  <td className="px-4 py-3 text-gray-700">{inv.company}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      inv.segment === 'Enterprise' ? 'bg-purple-100 text-purple-700' :
                      inv.segment === 'Mid-Market' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {inv.segment}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">
                    ${inv.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">{inv.daysInStage}d</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeInScale {
          animation: fadeInScale 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// KPI CARD COMPONENT
// ============================================================================

const KPICard = ({ title, value, subtitle, icon, index }) => {
  return (
    <div
      className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow"
      style={{
        animation: 'slideInDown 0.5s ease-out',
        animationDelay: `${index * 0.1}s`,
        animationFillMode: 'both'
      }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {subtitle && <p className="text-xs text-gray-600 mt-1">{subtitle}</p>}
        </div>
        {icon && <div className="text-3xl opacity-20">{icon}</div>}
      </div>
      <style>{`
        @keyframes slideInDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function InvoicePipeline() {
  const [data, setData] = useState(null);
  const [expandedStage, setExpandedStage] = useState(null);
  const [segment, setSegment] = useState('All');
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    const { stageData, invoices } = generateSampleData();
    setData({ stageData, invoices });
  }, []);

  if (!data) return <div className="w-full h-screen bg-gray-50"></div>;

  const { stageData, invoices } = data;
  const stages = ['Draft', 'Sent', 'Viewed', 'Partial Payment', 'Paid in Full', 'Overdue'];
  const totalValue = Object.values(stageData).reduce((sum, s) => sum + (s.count * s.avgAmount), 0);
  const avgTimeToPayment = 21;
  const overdueRate = ((stageData.Overdue.count / 609) * 100).toFixed(1);
  const autoCollectedPct = 68;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Invoice Pipeline</h1>
          <p className="text-gray-600">Real-time accounts receivable automation dashboard</p>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          <KPICard title="Total Pipeline Value" value={`$${(totalValue / 1000000).toFixed(1)}M`} subtitle="All stages combined" icon="ð°" index={0} />
          <KPICard title="Avg Time to Payment" value={`${avgTimeToPayment}d`} subtitle="From sent to paid" icon="â±ï¸" index={1} />
          <KPICard title="Overdue Rate" value={`${overdueRate}%`} subtitle={`${stageData.Overdue.count} invoices`} icon="â ï¸" index={2} />
          <KPICard title="Auto-Collected" value={`${autoCollectedPct}%`} subtitle="Of all collections" icon="â" index={3} />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-5 mb-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Customer Segment</label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              >
                <option>All</option>
                <option>Enterprise</option>
                <option>Mid-Market</option>
                <option>SMB</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              >
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="90">Last 90 Days</option>
                <option value="365">Last Year</option>
              </select>
            </div>
          </div>
        </div>

        {/* Pipeline Funnel */}
        <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Invoice Lifecycle Pipeline</h2>

          <div className="overflow-x-auto">
            <div className="flex gap-2 min-w-max pb-4">
              {stages.map((stage, index) => (
                <React.Fragment key={stage}>
                  <StageBox
                    stage={stage}
                    data={stageData[stage]}
                    invoices={invoices}
                    isOverdue={stage === 'Overdue'}
                    index={index}
                    isExpanded={expandedStage === stage}
                    onExpand={setExpandedStage}
                    segment={segment}
                    dateRange={dateRange}
                  />

                  {/* Arrow between stages */}
                  {index < stages.length - 1 && stage !== 'Paid in Full' && (
                    <div className="flex items-center justify-center">
                      <div className="w-8 h-0.5 bg-gradient-to-r from-blue-300 to-blue-100"></div>
                      <div className="w-0 h-0 border-l-4 border-l-transparent border-r-0 border-t-4 border-t-blue-300 border-b-4 border-b-transparent ml-1"></div>
                    </div>
                  )}

                  {/* Branch arrow for Overdue */}
                  {stage === 'Paid in Full' && (
                    <div className="flex items-center justify-center relative" style={{ width: '60px', height: '160px' }}>
                      <svg className="absolute w-full h-full" style={{ overflow: 'visible' }}>
                        <path
                          d="M 0 20 Q 20 80, 40 140"
                          stroke="#f97316"
                          strokeWidth="2"
                          fill="none"
                          strokeDasharray="4"
                          opacity="0.6"
                        />
                        <polygon points="40,140 35,130 45,135" fill="#f97316" opacity="0.6" />
                      </svg>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-8 pt-6 border-t border-gray-200 flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-400"></div>
              <span className="text-sm text-gray-600">Normal Pipeline</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-orange-400"></div>
              <span className="text-sm text-gray-600">Overdue (Risk)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gradient-to-r from-blue-300 to-transparent"></div>
              <span className="text-sm text-gray-600">Stage Flow</span>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Real-time data from Monk.com accounts receivable automation platform</p>
          <p className="mt-1">Last updated: {new Date().toLocaleTimeString()}</p>
        </div>
      </div>

      {/* Expanded Stage Modal */}
      {expandedStage && (
        <ExpandedStageTable
          stage={expandedStage}
          invoices={invoices}
          onClose={() => setExpandedStage(null)}
        />
      )}

      {/* Global Styles */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
        }

        * {
          box-sizing: border-box;
        }
      `}</style>
    </div>
  );
}
