import React from 'react'
import { LayoutDashboard, ShoppingCart, Package, CalendarRange } from 'lucide-react'

export type ViewType = 'SALES' | 'SALES_PERIOD' | 'PURCHASES' | 'INVENTORY'

interface Props {
  activeView: ViewType
  onViewChange: (view: ViewType) => void
  onLogout: () => void
}

export const Sidebar: React.FC<Props> = ({ activeView, onViewChange, onLogout }) => {
  const navItems = [
    { id: 'SALES', label: 'Sales Overview', icon: LayoutDashboard },
    { id: 'SALES_PERIOD', label: 'Sales by Period', icon: CalendarRange },
    { id: 'PURCHASES', label: 'Purchases', icon: ShoppingCart },
    { id: 'INVENTORY', label: 'Inventory', icon: Package },
  ] as const

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen font-sans">
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-xl font-bold text-white tracking-wide">Melivo Insights</h2>
        <p className="text-xs text-slate-400 mt-1">Analytics Platform</p>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.id
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={onLogout}
          className="w-full rounded-md border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
        >
          Logout
        </button>
      </div>
    </div>
  )
}
