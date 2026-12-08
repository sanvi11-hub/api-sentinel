import { useEffect, useState } from 'react'
import {
  History as HistoryIcon,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Loader2,
  Search,
} from 'lucide-react'

import {
  getEndpoints,
  getMonitoringHistory,
} from '../lib/dashboard'

import type { Endpoint, MonitoringCheck } from '../types'

interface HistoryItem extends MonitoringCheck {
  endpoint_name: string
  endpoint_url: string
}

export default function History() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')

  const loadHistory = async () => {
    try {
      setError('')

      const endpoints: Endpoint[] = await getEndpoints()

      const results = await Promise.all(
        endpoints.map(async (endpoint) => {
          try {
            const checks = await getMonitoringHistory(endpoint.id)

            return checks.map((check) => ({
              ...check,
              endpoint_name: endpoint.name,
              endpoint_url: endpoint.url,
            }))
          } catch {
            return []
          }
        })
      )

      const combined = results.flat()

      combined.sort(
        (a, b) =>
          new Date(b.checked_at).getTime() -
          new Date(a.checked_at).getTime()
      )

      setHistory(combined)
    } catch {
      setError('Unable to load monitoring history. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadHistory()
  }, [])

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.endpoint_name.toLowerCase().includes(search.toLowerCase()) ||
      item.endpoint_url.toLowerCase().includes(search.toLowerCase()) ||
      String(item.status_code ?? '').includes(search)

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Successful' && item.is_success) ||
      (filter === 'Failed' && !item.is_success)

    return matchesSearch && matchesFilter
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="mr-3 animate-spin" size={22} />
        Loading check history...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Monitoring History</h1>
          <p className="mt-1 text-sm text-slate-400">
            Review previous API checks, response times, and failures.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true)
            void loadHistory()
          }}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#111c30] p-5">
          <p className="text-sm text-slate-400">Total Checks</p>
          <p className="mt-2 text-3xl font-bold text-white">{history.length}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111c30] p-5">
          <p className="text-sm text-slate-400">Successful Checks</p>
          <p className="mt-2 text-3xl font-bold text-emerald-400">
            {history.filter((item) => item.is_success).length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111c30] p-5">
          <p className="text-sm text-slate-400">Failed Checks</p>
          <p className="mt-2 text-3xl font-bold text-red-400">
            {history.filter((item) => !item.is_success).length}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111c30]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5">
          <div>
            <h2 className="font-semibold text-white">Check Records</h2>
            <p className="mt-1 text-sm text-slate-400">
              {filteredHistory.length} records displayed
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search endpoints..."
                className="rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-300 outline-none"
            >
              <option>All</option>
              <option>Successful</option>
              <option>Failed</option>
            </select>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="p-12 text-center">
            <HistoryIcon className="mx-auto mb-3 text-slate-600" size={32} />
            <p className="font-medium text-slate-300">No check records found</p>
            <p className="mt-1 text-sm text-slate-500">
              Run a manual check from the Monitoring or Endpoints page.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/50 text-slate-400">
                <tr>
                  <th className="px-5 py-4">Endpoint</th>
                  <th className="px-5 py-4">Result</th>
                  <th className="px-5 py-4">HTTP Status</th>
                  <th className="px-5 py-4">Response Time</th>
                  <th className="px-5 py-4">Error Details</th>
                  <th className="px-5 py-4">Checked At</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">
                        {item.endpoint_name}
                      </p>
                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                        {item.endpoint_url}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {item.is_success ? (
                        <span className="inline-flex items-center gap-2 text-emerald-400">
                          <CheckCircle2 size={15} />
                          Success
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-red-400">
                          <XCircle size={15} />
                          Failed
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {item.status_code ?? '—'}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {item.response_time_ms != null
                        ? `${item.response_time_ms.toFixed(2)} ms`
                        : '—'}
                    </td>

                    <td className="max-w-xs px-5 py-4 text-xs text-red-300">
                      {item.error_message || '—'}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-400">
                      {new Date(item.checked_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}