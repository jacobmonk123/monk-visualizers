import { useState } from 'react'
import CashFlowWaterfall from './CashFlowWaterfall'
import CollectionsHeatmap from './CollectionsHeatmap'
import InvoicePipeline from './InvoicePipeline'
import RevenuePulse from './RevenuePulse'

const visualizers = [
  {
    id: 'revenue-pulse',
    name: 'Revenue Pulse',
    description: 'Real-time revenue analytics with sparkline trends',
    icon: 'â¡',
    component: RevenuePulse,
    color: 'from-blue-500 to-indigo-600',
  },
  {
    id: 'cash-flow',
    name: 'Cash Flow Waterfall',
    description: 'AR pipeline from invoices through collections',
    icon: 'ð§',
    component: CashFlowWaterfall,
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'collections-heatmap',
    name: 'Collections Heatmap',
    description: 'Daily collection activity across the year',
    icon: 'ð¥',
    component: CollectionsHeatmap,
    color: 'from-green-500 to-emerald-600',
  },
  {
    id: 'invoice-pipeline',
    name: 'Invoice Pipeline',
    description: 'Invoice lifecycle funnel with live flow animation',
    icon: 'ð',
    component: InvoicePipeline,
    color: 'from-violet-500 to-purple-600',
  },
]

export default function App() {
  const [activeViz, setActiveViz] = useState(null)

  if (activeViz) {
    const viz = visualizers.find(v => v.id === activeViz)
    const Component = viz.component
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
            <button
              onClick={() => setActiveViz(null)}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors font-medium"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back to Gallery
            </button>
            <div className="flex items-center gap-2">
              <span className="text-lg">{viz.icon}</span>
              <span className="font-semibold text-slate-900">{viz.name}</span>
            </div>
            <div className="w-24" />
          </div>
        </div>
        <Component />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-16 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            Interactive Dashboards
          </div>
          <h1 className="text-5xl font-bold text-slate-900 tracking-tight mb-4">
            Monk<span className="text-blue-600">.com</span> Visualizers
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Explore your accounts receivable data through interactive, real-time dashboards.
            Click any card below to dive in.
          </p>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visualizers.map((viz, i) => (
            <button
              key={viz.id}
              onClick={() => setActiveViz(viz.id)}
              className="group text-left bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-1 transition-all duration-300"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={`h-2 bg-gradient-to-r ${viz.color}`} />
              <div className="p-8">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-3xl">{viz.icon}</span>
                  <svg
                    className="w-5 h-5 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-1 transition-all"
                    viewBox="0 0 20 20"
                    fill="none"
                  >
                    <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {viz.name}
                </h2>
                <p className="text-slate-500 leading-relaxed">
                  {viz.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="text-center mt-16 text-sm text-slate-400">
          Built for Monk.com â Accounts Receivable Automation
        </div>
      </div>
    </div>
  )
}
