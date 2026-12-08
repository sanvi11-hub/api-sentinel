import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import {
  Loader2,
  ShieldCheck,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react'

import api from './lib/api'
import Sidebar from './components/layout/Sidebar'
import Dashboard from './pages/Dashboard'
import Endpoints from './pages/Endpoints'
import Incidents from './pages/Incidents'
import Analytics from './pages/Analytics'
import Monitoring from './pages/Monitoring'
import History from './pages/History'

interface User {
  id: number
  email: string
}

type AuthMode = 'login' | 'register'

function App() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [activePage, setActivePage] = useState('Overview')

  // Verify existing login session
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('api_sentinel_token')

      if (!token) {
        setLoading(false)
        return
      }

      try {
        const response = await api.get<User>('/api/auth/me')
        setUser(response.data)
      } catch {
        localStorage.removeItem('api_sentinel_token')
      } finally {
        setLoading(false)
      }
    }

    verifySession()
  }, [])

  // Login and registration
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      if (mode === 'register') {
        await api.post('/api/auth/register', {
          email,
          password,
        })

        setSuccess('Account created successfully. You can now sign in.')
        setMode('login')
        setPassword('')
      } else {
        const formData = new URLSearchParams()
        formData.append('username', email)
        formData.append('password', password)

        const response = await api.post('/api/auth/login', formData, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        })

        localStorage.setItem(
          'api_sentinel_token',
          response.data.access_token,
        )

        const profile = await api.get<User>('/api/auth/me')
        setUser(profile.data)
        setActivePage('Overview')
      }
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          'Something went wrong. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('api_sentinel_token')
    setUser(null)
    setEmail('')
    setPassword('')
    setMode('login')
    setActivePage('Overview')
  }

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080d19]">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      </div>
    )
  }

  // Authenticated workspace
  if (user) {
    return (
      <div className="flex min-h-screen bg-[#080d19] text-white">

        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          onLogout={handleLogout}
        />

        <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-10">

          {/* Header */}
          <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <p className="text-sm text-slate-500">
                API Sentinel / Workspace
              </p>

              <h2 className="mt-1 text-xl font-semibold">
                {activePage}
              </h2>
            </div>

            <div className="text-right">
              <p className="text-sm text-slate-300">
                {user.email}
              </p>

              <p className="mt-1 text-xs text-emerald-400">
                ● Authenticated
              </p>
            </div>
          </header>

          {/* Page routing */}

{activePage === 'Overview' && <Dashboard />}

{activePage === 'Endpoints' && <Endpoints />}

{activePage === 'Incidents' && <Incidents />}

{activePage === 'Analytics' && <Analytics />}

{activePage === 'Monitoring' && <Monitoring />}

{activePage === 'History' && <History />}

{![
  'Overview',
  'Endpoints',
  'Monitoring',
  'Analytics',
  'Incidents',
  'History',
].includes(activePage) && (
  <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-10">
    <h1 className="text-2xl font-bold">{activePage}</h1>
    <p className="mt-3 text-slate-400">
      This section is being integrated with the API Sentinel backend.
    </p>
  </div>
)}

        </main>
      </div>
    )
  }

  // Login and registration screen
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080d19] px-5 py-10">

      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-800 bg-[#0d1424] shadow-2xl lg:grid-cols-2">

        {/* Branding */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#102b40] via-[#0d1c32] to-[#080d19] p-12 lg:flex">

          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-cyan-400/10 p-3">
                <ShieldCheck className="text-cyan-400" size={30} />
              </div>

              <span className="text-2xl font-bold text-white">
                API Sentinel
              </span>
            </div>

            <div className="mt-24">
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
                Intelligent API Monitoring
              </p>

              <h1 className="text-4xl font-bold leading-tight text-white">
                Keep your APIs
                <br />
                <span className="text-cyan-400">
                  healthy and reliable.
                </span>
              </h1>

              <p className="mt-6 max-w-sm leading-7 text-slate-400">
                Monitor endpoint availability, track response times,
                detect failures, and manage incidents from one unified
                dashboard.
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-3 text-sm text-slate-500">
            <CheckCircle2 size={18} className="text-emerald-400" />
            Real-time monitoring. Actionable insights.
          </div>
        </div>

        {/* Authentication form */}
        <div className="flex items-center justify-center p-8 sm:p-12">

          <div className="w-full max-w-md">

            <div className="mb-8 lg:hidden">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-cyan-400" size={30} />

                <span className="text-2xl font-bold text-white">
                  API Sentinel
                </span>
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-cyan-400">
                Welcome to API Sentinel
              </p>

              <h2 className="text-3xl font-bold text-white">
                {mode === 'login' ? 'Welcome back' : 'Create account'}
              </h2>

              <p className="mt-3 text-sm text-slate-400">
                {mode === 'login'
                  ? 'Sign in to access your monitoring workspace.'
                  : 'Register to start monitoring your APIs.'}
              </p>
            </div>

            {success && (
              <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
                {success}
              </div>
            )}

            {error && (
              <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Email address
                </label>

                <div className="flex items-center rounded-xl border border-slate-700 bg-[#080d19] px-4 focus-within:border-cyan-500">
                  <Mail size={18} className="text-slate-500" />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    className="w-full bg-transparent px-3 py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Password
                </label>

                <div className="flex items-center rounded-xl border border-slate-700 bg-[#080d19] px-4 focus-within:border-cyan-500">

                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete={
                      mode === 'login'
                        ? 'current-password'
                        : 'new-password'
                    }
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-500 transition hover:text-cyan-400"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3.5 font-semibold text-[#080d19] transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Please wait...
                  </>
                ) : mode === 'login' ? (
                  'Sign In'
                ) : (
                  'Create Account'
                )}
              </button>

            </form>

            {/* Switch login/register */}
            <p className="mt-7 text-center text-sm text-slate-400">
              {mode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login')
                  setError('')
                  setSuccess('')
                  setPassword('')
                }}
                className="ml-2 font-semibold text-cyan-400 hover:text-cyan-300"
              >
                {mode === 'login' ? 'Create account' : 'Sign in'}
              </button>
            </p>

            <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-600">
              <ShieldCheck size={14} />
              Secure authentication powered by API Sentinel
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default App