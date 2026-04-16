import React, { useState, useMemo } from 'react';

/**
 * Collections Activity Heatmap
 * A GitHub-style contribution heatmap for Monk.com accounts receivable platform
 * Shows daily collection amounts over the past 12 months
 */

// Generate realistic sample data for past 12 months
const generateSampleData = () => {
  const data = {};
  const today = new Date(2026, 3, 15); // April 15, 2026

  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    // Generate realistic collection patterns
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseAmount = isWeekend ? 2000 : 8000;
    const variance = Math.random() * 0.8 + 0.2; // 0.2 to 1.0
    const amount = Math.floor(baseAmount * variance + (Math.random() - 0.5) * 3000);

    // Some days have no collections
    if (Math.random() < 0.15) {
      data[dateStr] = { amount: 0, invoices: 0, payments: [] };
      continue;
    }

    const numInvoices = Math.floor(Math.random() * 8) + 1;
    const payments = [];
    let totalAmount = 0;

    for (let j = 0; j < numInvoices; j++) {
      const payment = Math.floor(Math.random() * 15000) + 500;
      payments.push(payment);
      totalAmount += payment;
    }

    payments.sort((a, b) => b - a); // Sort descending

    data[dateStr] = {
      amount: Math.max(0, totalAmount),
      invoices: numInvoices,
      payments: payments.slice(0, 5), // Top 5 payments
    };
  }

  return data;
};

// Format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format date
const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

// Get color based on amount
const getColorClass = (amount, maxAmount) => {
  if (amount === 0) return 'bg-gray-100';
  const ratio = amount / maxAmount;

  if (ratio < 0.2) return 'bg-emerald-100';
  if (ratio < 0.4) return 'bg-emerald-200';
  if (ratio < 0.6) return 'bg-emerald-300';
  if (ratio < 0.8) return 'bg-emerald-400';
  return 'bg-emerald-600';
};

// Get background style for gradient
const getColorStyle = (amount, maxAmount) => {
  if (amount === 0) return { backgroundColor: '#f3f4f6' };

  const ratio = amount / maxAmount;
  // Mint to deep emerald gradient
  const hsl = `hsl(${150 - ratio * 20}, ${70 - ratio * 20}%, ${95 - ratio * 40}%)`;
  return { backgroundColor: hsl };
};

export default function CollectionsHeatmap() {
  const [selectedDate, setSelectedDate] = useState(null);
  const [data] = useState(generateSampleData());

  // Calculate statistics
  const stats = useMemo(() => {
    const amounts = Object.values(data).map(d => d.amount);
    const totalCollected = amounts.reduce((sum, a) => sum + a, 0);
    const maxAmount = Math.max(...amounts);
    const daysWithCollections = amounts.filter(a => a > 0).length;
    const averageDaily = daysWithCollections > 0 ? totalCollected / daysWithCollections : 0;

    let busiestDay = { date: '', amount: 0 };
    Object.entries(data).forEach(([date, dayData]) => {
      if (dayData.amount > busiestDay.amount) {
        busiestDay = { date, amount: dayData.amount };
      }
    });

    return {
      totalCollected,
      busiestDay,
      averageDaily,
      maxAmount,
      daysWithCollections,
    };
  }, [data]);

  // Build calendar grid
  const weeks = useMemo(() => {
    const weeks = [];
    const startDate = new Date(2025, 3, 15); // April 15, 2025 (one year ago)

    let currentWeek = [];
    const today = new Date(2026, 3, 15);

    const current = new Date(startDate);
    while (current <= today) {
      const dateStr = current.toISOString().split('T')[0];
      currentWeek.push(dateStr);

      if (current.getDay() === 6 || current >= today) { // Sunday or last day
        if (currentWeek.length > 0) {
          weeks.push([...currentWeek]);
          currentWeek = [];
        }
      }
      current.setDate(current.getDate() + 1);
    }

    return weeks;
  }, []);

  // Get months for header
  const months = useMemo(() => {
    const monthsSet = new Map();
    weeks.forEach(week => {
      if (week.length > 0) {
        const date = new Date(week[0]);
        const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
        if (!monthsSet.has(monthKey)) {
          monthsSet.set(monthKey, {
            name: date.toLocaleDateString('en-US', { month: 'short' }),
            weekIndex: weeks.findIndex(w => w[0] === week[0]),
          });
        }
      }
    });
    return Array.from(monthsSet.values());
  }, [weeks]);

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const selectedData = selectedDate ? data[selectedDate] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Collections Activity
          </h1>
          <p className="text-slate-600">
            Daily collection patterns over the past 12 months
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-slate-600 mb-2">Total Collected YTD</p>
            <p className="text-3xl font-bold text-emerald-600">
              {formatCurrency(stats.totalCollected)}
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-slate-600 mb-2">Busiest Day</p>
            <p className="text-2xl font-bold text-slate-900">
              {formatCurrency(stats.busiestDay.amount)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {formatDate(stats.busiestDay.date)}
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-slate-600 mb-2">Avg. Daily Collections</p>
            <p className="text-3xl font-bold text-slate-900">
              {formatCurrency(stats.averageDaily)}
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <p className="text-sm font-medium text-slate-600 mb-2">Active Collection Days</p>
            <p className="text-3xl font-bold text-slate-900">
              {stats.daysWithCollections}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              of 365 days
            </p>
          </div>
        </div>

        {/* Main Heatmap Container */}
        <div className="bg-white rounded-lg p-8 shadow-sm border border-slate-200 animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="flex gap-12">
            {/* Heatmap */}
            <div className="flex-1 overflow-x-auto">
              <div className="inline-block">
                {/* Month headers */}
                <div className="flex mb-4 pl-12">
                  {months.map((month, idx) => (
                    <div
                      key={idx}
                      className="text-xs font-semibold text-slate-600"
                      style={{ width: '13px', marginRight: '2px' }}
                    >
                      {month.name}
                    </div>
                  ))}
                </div>

                {/* Grid */}
                <div className="flex gap-1">
                  {/* Day labels */}
                  <div className="flex flex-col gap-1 pr-2">
                    {dayLabels.map((label, idx) => (
                      <div
                        key={idx}
                        className="text-xs font-medium text-slate-600 w-6 h-6 flex items-center justify-center"
                      >
                        {label}
                      </div>
                    ))}
                  </div>

                  {/* Weeks and days */}
                  <div className="flex gap-1">
                    {weeks.map((week, weekIdx) => (
                      <div key={weekIdx} className="flex flex-col gap-1">
                        {dayLabels.map((_, dayIdx) => {
                          const dateStr = week[dayIdx];
                          const dayData = dateStr ? data[dateStr] : null;
                          const isSelected = selectedDate === dateStr;

                          return (
                            <button
                              key={`${weekIdx}-${dayIdx}`}
                              onClick={() => setSelectedDate(dateStr)}
                              className={`
                                w-6 h-6 rounded-sm transition-all duration-200
                                ${isSelected ? 'ring-2 ring-offset-1 ring-emerald-500 shadow-lg' : 'hover:shadow-md'}
                                cursor-pointer
                              `}
                              style={{
                                ...getColorStyle(dayData?.amount || 0, stats.maxAmount),
                                opacity: dayData ? 1 : 0.3,
                              }}
                              title={
                                dayData
                                  ? `${formatDate(dateStr)}\n${formatCurrency(dayData.amount)}\n${dayData.invoices} invoices`
                                  : ''
                              }
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="w-48 flex-shrink-0">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Collection Amount</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-sm bg-gray-100" />
                  <span className="text-xs text-slate-600">No collections</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: 'hsl(150, 70%, 90%)' }} />
                  <span className="text-xs text-slate-600">Low</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: 'hsl(145, 65%, 75%)' }} />
                  <span className="text-xs text-slate-600">Medium</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: 'hsl(135, 60%, 50%)' }} />
                  <span className="text-xs text-slate-600">High</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-sm bg-emerald-600" />
                  <span className="text-xs text-slate-600">Very High</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        {selectedData && selectedDate && (
          <div className="mt-8 bg-white rounded-lg p-6 shadow-sm border border-slate-200 animate-fade-in">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {formatDate(selectedDate)}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Total: {formatCurrency(selectedData.amount)} across {selectedData.invoices} invoices
                </p>
              </div>
              <button
                onClick={() => setSelectedDate(null)}
                className="text-slate-500 hover:text-slate-700 text-2xl font-light"
              >
                Ã
              </button>
            </div>

            {selectedData.payments.length > 0 ? (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Top Payments</h3>
                <div className="space-y-2">
                  {selectedData.payments.map((payment, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-emerald-50 rounded-md border border-emerald-200"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-200 flex items-center justify-center text-sm font-semibold text-emerald-700">
                          {idx + 1}
                        </div>
                        <span className="text-sm text-slate-700">Invoice Payment</span>
                      </div>
                      <span className="font-semibold text-emerald-600">
                        {formatCurrency(payment)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-slate-500">No collections on this day</p>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fadeIn 0.6s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  
  
    
 "?2026, 3, 15); //April 15, 2026

  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    // Generate realistic collection patterns
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseAmount = isWeekend ? 2000 : 8000;
    const variance = Math.random() * 0.8 + 0.2; // 0.2 to 1.0
    const amount = Math.floor(baseAmount * variance + (Math.random() - 0.5) * 3000);
} // end