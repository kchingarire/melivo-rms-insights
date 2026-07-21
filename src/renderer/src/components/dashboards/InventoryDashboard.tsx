import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RefreshCw, PackageOpen, AlertTriangle, Boxes } from 'lucide-react'
import { FilterOptions, InventoryData, DashboardFilters } from '../../../../shared/types'
import { DonutChart } from '../charts/DonutChart'
import { BarChart } from '../charts/BarChart'
import { TrendingUp, Activity } from 'lucide-react'

export function InventoryDashboard() {
  const [data, setData] = useState<InventoryData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null)
  const [filters, setFilters] = useState<DashboardFilters>({})

  const loadData = async (currentFilters: DashboardFilters) => {
    setLoading(true)
    setError(null)
    try {
      const result = await window.api.getInventoryData(currentFilters)
      setData(result)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to load inventory data')
    } finally {
      setLoading(false)
    }
  }

  const loadOptions = async () => {
    try {
      const opts = await window.api.getFilterOptions()
      setFilterOptions(opts)
    } catch(err) {
      console.error('Failed to load filter options', err)
    }
  }

  useEffect(() => {
    loadOptions()
  }, [])

  useEffect(() => {
    loadData(filters)
  }, [filters])

  const handleFilterChange = (key: keyof DashboardFilters, value: string) => {
    setFilters(prev => {
      const newFilters = { ...prev }
      if (!value) {
        delete newFilters[key]
      } else {
        newFilters[key] = value
      }
      return newFilters
    })
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val)
  }

  if (loading && !data) {
    return (
      <div className="flex h-full items-center justify-center text-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
          <p>Loading Inventory Analytics...</p>
        </div>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="flex h-full items-center justify-center text-slate-50">
        <div className="flex flex-col items-center space-y-4 text-red-500">
          <p>Error: {error}</p>
          <Button onClick={() => loadData(filters)} variant="outline" className="text-slate-50 border-slate-50">
            Retry
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 text-slate-50 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Inventory Overview</h1>
          <p className="text-slate-400 mt-1">Real-time Stock Valuation</p>
        </div>
        <Button onClick={() => loadData(filters)} variant="outline" className="bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800">
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filter Bar */}
      {filterOptions && (
        <div className="flex space-x-4 bg-slate-900 border border-slate-800 p-4 rounded-lg">
          <div className="flex flex-col space-y-1">
            <label className="text-xs text-slate-400 font-medium uppercase tracking-wider">Department</label>
            <select 
              value={filters.departmentId || ''} 
              onChange={(e) => handleFilterChange('departmentId', e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block w-48 p-2.5 outline-none"
            >
              <option value="">All Departments</option>
              {filterOptions.departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          
          <div className="flex flex-col space-y-1">
            <label className="text-xs text-slate-400 font-medium uppercase tracking-wider">Category</label>
            <select 
              value={filters.categoryId || ''} 
              onChange={(e) => handleFilterChange('categoryId', e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block w-48 p-2.5 outline-none"
            >
              <option value="">All Categories</option>
              {filterOptions.categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-xs text-slate-400 font-medium uppercase tracking-wider">Product</label>
            <select 
              value={filters.productId || ''} 
              onChange={(e) => handleFilterChange('productId', e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block w-64 p-2.5 outline-none"
            >
              <option value="">All Products</option>
              {filterOptions.products.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {data && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Total Valuation</CardTitle>
                <DollarSign className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{formatCurrency(data.kpis.totalValuation)}</div>
                <p className="text-xs text-slate-500 mt-1">Total Stock Value</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Total Units</CardTitle>
                <Boxes className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{data.kpis.totalUnits.toLocaleString()}</div>
                <p className="text-xs text-slate-500 mt-1">Items in Stock</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Low Stock Warnings</CardTitle>
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-amber-500">{data.kpis.lowStockCount}</div>
                <p className="text-xs text-slate-500 mt-1">Below Reorder Level</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Out of Stock</CardTitle>
                <PackageOpen className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-500">{data.kpis.outOfStockCount}</div>
                <p className="text-xs text-slate-500 mt-1">Zero Inventory Items</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 mt-4">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Inventory Turnover Ratio</CardTitle>
                <Activity className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{data.kpis.inventoryTurnover.toFixed(2)}x</div>
                <p className="text-xs text-slate-500 mt-1">Annualized based on last 30 days</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">GMROI (Gross Margin Return on Investment)</CardTitle>
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{data.kpis.gmroi.toFixed(2)}x</div>
                <p className="text-xs text-slate-500 mt-1">Annualized based on last 30 days</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-slate-900 border-slate-800 flex flex-col">
              <CardContent className="p-6 flex-grow min-h-[350px]">
                <DonutChart data={data.valuationByDepartment.map(d => ({ name: d.name, profit: d.value }))} title="Inventory Valuation by Department" valueLabel="Valuation" />
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800 flex flex-col">
              <CardContent className="p-6 flex-grow min-h-[350px]">
                <DonutChart data={(() => {
                  const sorted = [...data.valuationByCategory].sort((a, b) => b.value - a.value);
                  const top = sorted.slice(0, 9);
                  const rest = sorted.slice(9);
                  if (rest.length > 0) {
                    const otherValue = rest.reduce((sum, item) => sum + item.value, 0);
                    top.push({ name: 'Other', value: otherValue });
                  }
                  return top.map(d => ({ name: d.name, profit: d.value }));
                })()} title="Inventory Valuation by Category" valueLabel='Valuation' />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2 mt-2">
            <Card className="bg-slate-900 border-slate-800 flex flex-col">
              <CardContent className="p-6 flex-grow min-h-[350px]">
                <BarChart data={data.topOverstocked.map(d => ({ name: d.name, quantity: d.value }))} title="Top Overstocked Items (Value)" />
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800 flex flex-col">
              <CardContent className="p-6 flex-grow min-h-[350px]">
                <BarChart data={data.deadStock.map(d => ({ name: d.name, quantity: d.value }))} title="Dead Stock (Value) - No Sales in 90 Days" />
              </CardContent>
            </Card>
          </div>

          <Card className="bg-slate-900 border-slate-800 border-l-4 border-l-amber-500 mt-6">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-slate-100 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-amber-500" />
                Low Stock Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-slate-800">
                <table className="w-full text-sm text-left text-slate-300">
                  <thead className="text-xs uppercase bg-slate-950/50 text-slate-400">
                    <tr>
                      <th className="px-6 py-3 font-medium">Code</th>
                      <th className="px-6 py-3 font-medium">Product Name</th>
                      <th className="px-6 py-3 font-medium text-right">Current Stock</th>
                      <th className="px-6 py-3 font-medium text-right">Reorder Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.lowStockAlerts.map((row, i) => (
                      <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-400">{row.code}</td>
                        <td className="px-6 py-4">{row.name}</td>
                        <td className="px-6 py-4 text-right font-bold text-red-400">{row.stock}</td>
                        <td className="px-6 py-4 text-right text-slate-500">{row.reorder}</td>
                      </tr>
                    ))}
                    {data.lowStockAlerts.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-4 text-center text-slate-500">No low stock alerts</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

// Quick import hack to ensure DollarSign works since it was left out of lucide-react imports above
import { DollarSign } from 'lucide-react'
