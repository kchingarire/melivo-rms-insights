import { useState } from 'react'
import { LoginScreen } from './components/LoginScreen'
import { Layout } from './components/layout/Layout'
import { ViewType } from './components/layout/Sidebar'
import { SalesDashboard } from './components/dashboards/SalesDashboard'
import { SalesPeriodDashboard } from './components/dashboards/SalesPeriodDashboard'
import { PurchasesDashboard } from './components/dashboards/PurchasesDashboard'
import { InventoryDashboard } from './components/dashboards/InventoryDashboard'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [activeView, setActiveView] = useState<ViewType>('SALES')

  if (!isLoggedIn) {
    return <LoginScreen onLoginSuccess={() => setIsLoggedIn(true)} />
  }

  const renderDashboard = () => {
    switch (activeView) {
      case 'SALES':
        return <SalesDashboard />
      case 'SALES_PERIOD':
        return <SalesPeriodDashboard />
      case 'PURCHASES':
        return <PurchasesDashboard />
      case 'INVENTORY':
        return <InventoryDashboard />
      default:
        return <SalesDashboard />
    }
  }

  return (
    <Layout 
      activeView={activeView} 
      onViewChange={setActiveView} 
      onLogout={() => setIsLoggedIn(false)}
    >
      {renderDashboard()}
    </Layout>
  )
}

export default App
