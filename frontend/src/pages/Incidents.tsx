import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Loader2,
  ShieldCheck,
} from 'lucide-react'

import { getIncidents, resolveIncident } from '../lib/dashboard'
import type { Incident } from '../types'

export default function Incidents() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [resolving, setResolving] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  const loadIncidents = async () => {
    try {
      setError('')
      const data = await getIncidents()
      setIncidents(data)
    } catch {
      setError('Unable to load incidents.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadIncidents()
  }, [])

  const handleResolve = async (id: number) => {
    try {
      setResolving(id)
      setError('')
      await resolveIncident(id)
      await loadIncidents()
    } catch {
      setError('Unable to resolve this incident.')
    } finally {
      setResolving(null)
    }
  }

  const filteredIncidents = incidents.filter((incident) => {
    if (filter === 'all') return true
    return incident.status.toLowerCase() === filter
  })

  const openCount = incidents.filter(
    (i) => i.status.toLowerCase() === 'open'
  ).length

  const resolvedCount = incidents.filter(
    (i) => i.status.toLowerCase() === 'resolved'
  ).length

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-10 text-slate-400">
        <Loader2 className="animate-spin" />
        Loading incidents...
      </div>
    )
  }

  return (
    <div className="space-y-8">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Incidents</h1>
          <p className="mt-2 text-slate-400">
            Track API failures and monitor incident resolution.
          </p>
        </div>

        <button
          onClick={loadIncidents}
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

      <div className="grid gap-5 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
          <AlertTriangle className="text-orange-400" size={23} />
          <p className="mt-4 text-sm text-slate-400">Total Incidents</p>
          <h2 className="mt-2 text-3xl font-bold text-white">
            {incidents.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
          <Clock className="text-red-400" size={23} />
          <p className="mt-4 text-sm text-slate-400">Open Incidents</p>
          <h2 className="mt-2 text-3xl font-bold text-red-400">
            {openCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
          <CheckCircle2 className="text-emerald-400" size={23} />
          <p className="mt-4 text-sm text-slate-400">Resolved Incidents</p>
          <h2 className="mt-2 text-3xl font-bold text-emerald-400">
            {resolvedCount}
          </h2>
        </div>

      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111c30]">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-6">
          <h2 className="text-lg font-semibold text-white">
            Incident History
          </h2>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#080d19] px-4 py-2 text-sm text-white outline-none"
          >
            <option value="all">All Incidents</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        {filteredIncidents.length === 0 ? (
          <div className="p-12 text-center">
            <ShieldCheck size={40} className="mx-auto text-emerald-400" />
            <p className="mt-4 text-slate-300">No incidents found.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">

            {filteredIncidents.map((incident) => (
              <div
                key={incident.id}
                className="flex flex-col justify-between gap-5 p-6 md:flex-row md:items-center"
              >
                <div className="flex gap-4">
                  <div className="h-fit rounded-xl bg-orange-500/10 p-3">
                    <AlertTriangle className="text-orange-400" size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      {incident.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {incident.failure_reason || 'No additional details'}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Incident #{incident.id} · Endpoint #{incident.endpoint_id}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Started: {new Date(incident.started_at).toLocaleString()}
                    </p>

                    {incident.resolved_at && (
                      <p className="mt-1 text-xs text-slate-500">
                        Resolved: {new Date(incident.resolved_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      incident.status.toLowerCase() === 'open'
                        ? 'bg-red-500/10 text-red-400'
                        : 'bg-emerald-500/10 text-emerald-400'
                    }`}
                  >
                    {incident.status}
                  </span>

                  {incident.status.toLowerCase() === 'open' && (
                    <button
                      onClick={() => handleResolve(incident.id)}
                      disabled={resolving === incident.id}
                      className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50"
                    >
                      {resolving === incident.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={15} />
                      )}
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}

          </div>
        )}
      </section>
    </div>
  )
}