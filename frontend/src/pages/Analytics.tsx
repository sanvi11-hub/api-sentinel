import { useEffect, useState } from 'react'
import {
  Activity,
  TrendingUp,
  Clock,
  RefreshCw,
  Loader2,
} from 'lucide-react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts'

import {
  getOverview,
  getEndpointAnalytics,
} from '../lib/dashboard'

import type {
  AnalyticsOverview,
  EndpointAnalytics,
} from '../types'

export default function Analytics() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null)
  const [endpointData, setEndpointData] = useState<EndpointAnalytics[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadAnalytics = async () => {
    try {
      setError('')

      const [overviewResult, endpointResult] = await Promise.all([
        getOverview(),
        getEndpointAnalytics(),
      ])

      setOverview(overviewResult)
      setEndpointData(endpointResult)
    } catch {
      setError('Unable to load analytics data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-10 text-slate-400">
        <Loader2 className="animate-spin" />
        Loading analytics...
      </div>
    )
  }

  const chartData = endpointData.map((endpoint) => ({
    name: endpoint.name.length > 15
      ? endpoint.name.slice(0, 15) + '...'
      : endpoint.name,
    uptime: Number(endpoint.uptime_percentage.toFixed(2)),
    responseTime: Number(endpoint.average_response_time_ms.toFixed(2)),
    successful: endpoint.successful_checks,
    failed: endpoint.failed_checks,
  }))

  return (
    <div className="space-y-8">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="mt-2 text-slate-400">
            Understand API reliability and monitoring performance.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {error}
        </div>
      )}

      {overview && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

            <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
              <Activity className="text-cyan-400" size={23} />
              <p className="mt-4 text-sm text-slate-400">Overall Uptime</p>
              <h2 className="mt-2 text-3xl font-bold text-white">
                {overview.uptime_percentage.toFixed(2)}%
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
              <Clock className="text-amber-400" size={23} />
              <p className="mt-4 text-sm text-slate-400">Average Response Time</p>
              <h2 className="mt-2 text-3xl font-bold text-white">
                {overview.average_response_time_ms.toFixed(0)} ms
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
              <TrendingUp className="text-emerald-400" size={23} />
              <p className="mt-4 text-sm text-slate-400">Total Checks</p>
              <h2 className="mt-2 text-3xl font-bold text-white">
                {overview.total_checks}
              </h2>
            </div>

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            {/* Uptime chart */}
            <section className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
              <h2 className="mb-6 text-lg font-semibold text-white">
                Endpoint Uptime Comparison
              </h2>

              <div className="h-72">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <CartesianGrid stroke="#263449" strokeDasharray="3 3" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis domain={[0, 100]} stroke="#94a3b8" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0d1424',
                          border: '1px solid #334155',
                          borderRadius: '12px',
                          color: '#fff',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="uptime"
                        stroke="#22d3ee"
                        fill="#0891b2"
                        fillOpacity={0.2}
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="pt-20 text-center text-slate-500">
                    No endpoint analytics available.
                  </p>
                )}
              </div>
            </section>

            {/* Response time chart */}
            <section className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
              <h2 className="mb-6 text-lg font-semibold text-white">
                Average Response Time
              </h2>

              <div className="h-72">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid stroke="#263449" strokeDasharray="3 3" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0d1424',
                          border: '1px solid #334155',
                          borderRadius: '12px',
                          color: '#fff',
                        }}
                      />
                      <Bar
                        dataKey="responseTime"
                        fill="#a78bfa"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="pt-20 text-center text-slate-500">
                    No response time data available.
                  </p>
                )}
              </div>
            </section>

          </div>

          {/* Endpoint performance table */}
          <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111c30]">

            <div className="border-b border-slate-800 p-6">
              <h2 className="text-lg font-semibold text-white">
                Endpoint Performance
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0d1424] text-slate-400">
                  <tr>
                    <th className="p-4">Endpoint</th>
                    <th className="p-4">Uptime</th>
                    <th className="p-4">Avg Response</th>
                    <th className="p-4">Successful</th>
                    <th className="p-4">Failed</th>
                  </tr>
                </thead>

                <tbody>
                  {endpointData.map((endpoint) => (
                    <tr
                      key={endpoint.endpoint_id}
                      className="border-t border-slate-800 text-slate-300"
                    >
                      <td className="p-4 font-medium text-white">
                        {endpoint.name}
                      </td>

                      <td className="p-4 text-emerald-400">
                        {endpoint.uptime_percentage.toFixed(2)}%
                      </td>

                      <td className="p-4">
                        {endpoint.average_response_time_ms.toFixed(0)} ms
                      </td>

                      <td className="p-4">
                        {endpoint.successful_checks}
                      </td>

                      <td className="p-4 text-red-400">
                        {endpoint.failed_checks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </section>
        </>
      )}
    </div>
  )
}