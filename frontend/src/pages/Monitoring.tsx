import { useEffect, useState } from 'react'
import {
  Activity,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  Play,
} from 'lucide-react'

import {
  getEndpoints,
  getEndpointHealth,
  triggerCheck,
} from '../lib/dashboard'

import type { Endpoint, EndpointHealth } from '../types'

interface MonitoringItem {
  endpoint: Endpoint
  health: EndpointHealth | null
}

export default function Monitoring() {
  const [items, setItems] = useState<MonitoringItem[]>([])
  const [loading, setLoading] = useState(true)
  const [checkingId, setCheckingId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadMonitoring = async () => {
    try {
      setError('')

      const endpoints = await getEndpoints()

      const results = await Promise.all(
        endpoints.map(async (endpoint) => {
          try {
            const health = await getEndpointHealth(endpoint.id)
            return { endpoint, health }
          } catch {
            return { endpoint, health: null }
          }
        })
      )

      setItems(results)
    } catch {
      setError('Unable to load monitoring data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadMonitoring()
  }, [])

  const handleCheck = async (id: number) => {
    try {
      setCheckingId(id)
      setMessage('')
      setError('')

      const result = await triggerCheck(id)

      setMessage(
        result.is_success
          ? `Check completed successfully. HTTP ${result.status_code}.`
          : `Check failed: ${result.error_message || 'Unknown monitoring error'}`
      )

      await loadMonitoring()
    } catch {
      setError('Unable to perform the manual check.')
    } finally {
      setCheckingId(null)
    }
  }

  const getStatus = (health: EndpointHealth | null) => {
    if (!health) return 'No data'

    return health.status || 'Unknown'
  }

  const isHealthy = (health: EndpointHealth | null) => {
    return health?.status?.toLowerCase() === 'healthy' ||
      health?.status?.toLowerCase() === 'up' ||
      health?.status?.toLowerCase() === 'operational'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="mr-3 animate-spin" size={22} />
        Loading monitoring data...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Monitoring</h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor endpoint health and run manual availability checks.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true)
            void loadMonitoring()
          }}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {message && (
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-sm text-blue-300">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#111c30] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Total Endpoints</span>
            <Activity className="text-blue-400" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{items.length}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111c30] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Active Endpoints</span>
            <CheckCircle2 className="text-emerald-400" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {items.filter((item) => item.endpoint.is_active).length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111c30] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Inactive Endpoints</span>
            <XCircle className="text-red-400" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {items.filter((item) => !item.endpoint.is_active).length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111c30]">
        <div className="border-b border-slate-800 p-5">
          <h2 className="font-semibold text-white">Endpoint Health</h2>
          <p className="mt-1 text-sm text-slate-400">
            Current health information for your registered endpoints.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="p-10 text-center text-slate-400">
            No endpoints registered yet. Add an endpoint to start monitoring.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/50 text-slate-400">
                <tr>
                  <th className="px-5 py-4">Endpoint</th>
                  <th className="px-5 py-4">Health</th>
                  <th className="px-5 py-4">HTTP Status</th>
                  <th className="px-5 py-4">Response Time</th>
                  <th className="px-5 py-4">Last Checked</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {items.map(({ endpoint, health }) => (
                  <tr key={endpoint.id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{endpoint.name}</p>
                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                        {endpoint.url}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-2 ${
                          isHealthy(health)
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                        }`}
                      >
                        {isHealthy(health) ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <XCircle size={15} />
                        )}
                        {getStatus(health)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {health?.latest_status_code ?? '—'}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {health?.latest_response_time_ms != null
                        ? `${health.latest_response_time_ms.toFixed(2)} ms`
                        : '—'}
                    </td>

                    <td className="px-5 py-4 text-slate-400">
                      {health?.last_checked_at
                        ? new Date(health.last_checked_at).toLocaleString()
                        : 'Never'}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        disabled={!endpoint.is_active || checkingId === endpoint.id}
                        onClick={() => handleCheck(endpoint.id)}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {checkingId === endpoint.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Play size={14} />
                        )}
                        Check Now
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#111c30] p-4 text-sm text-slate-400">
        <Clock size={18} className="mt-0.5 shrink-0 text-blue-400" />
        <p>
          Manual checks are available here. Automatic recurring monitoring is
          currently disabled in the serverless production deployment.
        </p>
      </div>
    </div>
  )
}