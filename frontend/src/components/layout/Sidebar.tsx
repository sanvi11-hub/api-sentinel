import {
  Activity,
  LayoutDashboard,
  Globe,
  ChartNoAxesCombined,
  AlertTriangle,
  History,
  Settings,
  Shield,
  LogOut,
} from 'lucide-react'

interface SidebarProps {
  activePage: string
  setActivePage: (page: string) => void
  onLogout: () => void
}

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Endpoints', icon: Globe },
  { name: 'Monitoring', icon: Activity },
  { name: 'Analytics', icon: ChartNoAxesCombined },
  { name: 'Incidents', icon: AlertTriangle },
  { name: 'History', icon: History },
]

export default function Sidebar({
  activePage,
  setActivePage,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="w-64 min-h-screen bg-[#0d1424] border-r border-slate-800 flex flex-col">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="bg-cyan-500/15 p-2 rounded-xl">
            <Shield className="text-cyan-400" size={25} />
          </div>
          <div>
            <h1 className="text-white font-bold text-xl">API Sentinel</h1>
            <p className="text-xs text-slate-500">Monitoring Platform</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 flex-1">
        <p className="text-xs text-slate-500 uppercase tracking-wider mb-4 px-3">
          Workspace
        </p>

        <div className="space-y-2">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setActivePage(name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                activePage === name
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={19} />
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white">
          <Settings size={18} />
          Settings
        </button>

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  )
}