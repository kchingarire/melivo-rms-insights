import React from 'react'
import { Sidebar, ViewType } from './Sidebar'

interface Props {
  activeView: ViewType
  onViewChange: (view: ViewType) => void
  onLogout: () => void
  children: React.ReactNode
}

export const Layout: React.FC<Props> = ({ activeView, onViewChange, onLogout, children }) => {
  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden font-sans">
      <Sidebar activeView={activeView} onViewChange={onViewChange} onLogout={onLogout} />
      <main className="flex-1 overflow-y-auto relative">
        {children}
      </main>
    </div>
  )
}
