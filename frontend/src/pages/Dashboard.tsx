import { useEffect, useState } from 'react'
import {
  Activity,
  Globe,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  RefreshCw,
} from 'lucide-react'

import {
  getOverview,
  getEndpoints,
  getIncidents,
} from '../lib/dashboard'

import type {
  AnalyticsOverview,
  Endpoint,
  Incident,
} from '../types'

export default function Dashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null)
  const [endpoints, setEndpoints] = useState<Endpoint[]>([])
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    try {
      setError('')

      const [overviewData, endpointData, incidentData] =
        await Promise.all([
          getOverview(),
          getEndpoints(),
          getIncidents(),
        ])

      setOverview(overviewData)
      setEndpoints(endpointData)
      setIncidents(incidentData)
    } catch (err) {
      console.error(err)
      setError('Unable to load dashboard data. Check your backend connection.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()

    const interval = setInterval(loadDashboard, 30000)
    return () => clearInterval(interval)
  }, [])

  const cards = overview
    ? [
        {
          title: 'Total Endpoints',
          value: overview.total_endpoints,
          icon: Globe,
          color: 'text-cyan-400',
        },
        {
          title: 'Successful Checks',
          value: overview.successful_checks,
          icon: CheckCircle,
          color: 'text-emerald-400',
        },
        {
          title: 'Failed Checks',
          value: overview.failed_checks,
          icon: XCircle,
          color: 'text-red-400',
        },
        {
          title: 'Uptime',
          value: `${overview.uptime_percentage.toFixed(2)}%`,
          icon: Activity,
          color: 'text-violet-400',
        },
        {
          title: 'Avg Response Time',
          value: `${overview.average_response_time_ms.toFixed(0)} ms`,
          icon: Clock,
          color: 'text-amber-400',
        },
        {
          title: 'Open Incidents',
          value: overview.open_incidents,
          icon: AlertTriangle,
          color: 'text-orange-400',
        },
      ]
    : []

  if (loading) {
    return (
      <div className="text-slate-300 p-10">
        Loading API Sentinel dashboard...
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Overview</h1>
          <p className="text-slate-400 mt-2">
            Monitor your APIs and track platform performance.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-4 rounded-xl">
          {error}
        </div>
      )}

      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {cards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.title}
                className="bg-[#111c30] border border-slate-800 rounded-2xl p-6"
              >
                <div className="flex justify-between items-center">
                  <p className="text-slate-400 text-sm">{card.title}</p>
                  <Icon className={card.color} size={22} />
                </div>

                <h2 className="text-3xl font-bold text-white mt-5">
                  {card.value}
                </h2>
              </div>
            )
          })}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-[#111c30] border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-5">
            Monitored Endpoints
          </h2>

          <div className="space-y-4">
            {endpoints.map((endpoint) => (
              <div
                key={endpoint.id}
                className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4"
              >
                <div className="min-w-0">
                  <p className="text-white font-medium">
                    {endpoint.name}
                  </p>
                  <p className="text-slate-500 text-sm truncate">
                    {endpoint.url}
                  </p>
                </div>

                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    endpoint.is_active
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {endpoint.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}

            {endpoints.length === 0 && (
              <p className="text-slate-500">No endpoints registered.</p>
            )}
          </div>
        </section>

        <section className="bg-[#111c30] border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-5">
            Recent Incidents
          </h2>

          <div className="space-y-4">
            {incidents.slice(0, 5).map((incident) => (
              <div
                key={incident.id}
                className="border-b border-slate-800 pb-4"
              >
                <div className="flex justify-between gap-3">
                  <p className="text-white font-medium">
                    {incident.title}
                  </p>

                  <span className="text-xs text-orange-400">
                    {incident.status}
                  </span>
                </div>

                <p className="text-slate-500 text-sm mt-2">
                  {incident.failure_reason || 'No additional details'}
                </p>
              </div>
            ))}

            {incidents.length === 0 && (
              <p className="text-slate-500">No incidents recorded.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}