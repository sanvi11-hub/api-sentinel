import { useEffect, useState } from 'react'
import {
  Plus,
  Globe,
  RefreshCw,
  Trash2,
  Pencil,
  Power,
  Activity,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import {
  getEndpoints,
  createEndpoint,
  updateEndpoint,
  deleteEndpoint,
  toggleEndpoint,
  triggerCheck,
} from '../lib/dashboard'

import type { Endpoint } from '../types'

export default function Endpoints() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [interval, setInterval] = useState(60)

  const [checkingId, setCheckingId] = useState<number | null>(null)

  const loadEndpoints = async () => {
    try {
      setError('')
      const data = await getEndpoints()
      setEndpoints(data)
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Unable to load endpoints.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEndpoints()
  }, [])

  const resetForm = () => {
    setName('')
    setUrl('')
    setInterval(60)
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const data = {
        name,
        url,
        interval_seconds: interval,
      }

      if (editingId !== null) {
        await updateEndpoint(editingId, data)
        setMessage('Endpoint updated successfully.')
      } else {
        await createEndpoint(data)
        setMessage('Endpoint added successfully.')
      }

      resetForm()
      await loadEndpoints()
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Unable to save endpoint.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (endpoint: Endpoint) => {
    setEditingId(endpoint.id)
    setName(endpoint.name)
    setUrl(endpoint.url)
    setInterval(endpoint.interval_seconds)
    setShowForm(true)
    setError('')
    setMessage('')
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this endpoint?')) {
      return
    }

    try {
      setError('')
      setMessage('')
      await deleteEndpoint(id)
      setMessage('Endpoint deleted successfully.')
      await loadEndpoints()
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Unable to delete endpoint.'
      )
    }
  }

  const handleToggle = async (id: number) => {
    try {
      setError('')
      setMessage('')
      await toggleEndpoint(id)
      setMessage('Monitoring status updated.')
      await loadEndpoints()
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Unable to update monitoring status.'
      )
    }
  }

  const handleCheck = async (id: number) => {
    setCheckingId(id)
    setError('')
    setMessage('')

    try {
      const result = await triggerCheck(id)

      setMessage(
        `Manual check completed. HTTP status: ${result.status_code ?? 'Unavailable'}`
      )

      await loadEndpoints()
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Manual health check failed.'
      )
    } finally {
      setCheckingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-10 text-slate-400">
        <Loader2 className="animate-spin" />
        Loading endpoints...
      </div>
    )
  }

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Endpoints
          </h1>
          <p className="mt-2 text-slate-400">
            Register, configure and manage your monitored APIs.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadEndpoints}
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-slate-300 hover:bg-slate-800"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={() => {
              resetForm()
              setShowForm(true)
              setError('')
              setMessage('')
            }}
            className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <Plus size={18} />
            Add Endpoint
          </button>
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {/* Add/Edit form */}
      {showForm && (
        <section className="rounded-2xl border border-cyan-500/20 bg-[#111c30] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              {editingId !== null ? 'Edit Endpoint' : 'Register New Endpoint'}
            </h2>

            <button
              onClick={resetForm}
              className="text-slate-400 hover:text-white"
            >
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Endpoint Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. GitHub API"
                required
                className="w-full rounded-xl border border-slate-700 bg-[#080d19] px-4 py-3 text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                API URL
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://api.example.com"
                required
                className="w-full rounded-xl border border-slate-700 bg-[#080d19] px-4 py-3 text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Monitoring Interval (seconds)
              </label>
              <input
                type="number"
                min="10"
                max="86400"
                value={interval}
                onChange={(e) => setInterval(Number(e.target.value))}
                required
                className="w-full rounded-xl border border-slate-700 bg-[#080d19] px-4 py-3 text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-end gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                {editingId !== null ? 'Save Changes' : 'Register Endpoint'}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-700 px-5 py-3 text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Summary */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-5">
          <p className="text-sm text-slate-400">Total Endpoints</p>
          <p className="mt-3 text-3xl font-bold text-white">
            {endpoints.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-5">
          <p className="text-sm text-slate-400">Active</p>
          <p className="mt-3 text-3xl font-bold text-emerald-400">
            {endpoints.filter((e) => e.is_active).length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-5">
          <p className="text-sm text-slate-400">Inactive</p>
          <p className="mt-3 text-3xl font-bold text-slate-400">
            {endpoints.filter((e) => !e.is_active).length}
          </p>
        </div>
      </div>

      {/* Endpoint list */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111c30]">
        <div className="border-b border-slate-800 p-6">
          <h2 className="text-lg font-semibold text-white">
            Registered Endpoints
          </h2>
        </div>

        {endpoints.length === 0 ? (
          <div className="p-12 text-center">
            <Globe size={35} className="mx-auto text-slate-600" />
            <p className="mt-4 text-slate-300">
              No endpoints registered yet.
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Add your first API endpoint to start monitoring.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {endpoints.map((endpoint) => (
              <div
                key={endpoint.id}
                className="flex flex-col justify-between gap-5 p-6 transition hover:bg-slate-800/20 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="rounded-xl bg-cyan-500/10 p-3">
                    <Globe size={22} className="text-cyan-400" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold text-white">
                      {endpoint.name}
                    </h3>

                    <p className="mt-1 break-all text-sm text-slate-500">
                      {endpoint.url}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Check interval: {endpoint.interval_seconds} seconds
                    </p>

                    <span
                      className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        endpoint.is_active
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-slate-700 text-slate-400'
                      }`}
                    >
                      {endpoint.is_active ? '● Monitoring Active' : '● Monitoring Paused'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleCheck(endpoint.id)}
                    disabled={checkingId === endpoint.id}
                    title="Run manual health check"
                    className="flex items-center gap-2 rounded-lg border border-cyan-500/30 px-3 py-2 text-sm text-cyan-400 hover:bg-cyan-500/10 disabled:opacity-50"
                  >
                    {checkingId === endpoint.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Activity size={16} />
                    )}
                    Check
                  </button>

                  <button
                    onClick={() => handleToggle(endpoint.id)}
                    title="Toggle monitoring"
                    className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-700"
                  >
                    <Power size={17} />
                  </button>

                  <button
                    onClick={() => handleEdit(endpoint)}
                    title="Edit endpoint"
                    className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-700"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => handleDelete(endpoint.id)}
                    title="Delete endpoint"
                    className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}