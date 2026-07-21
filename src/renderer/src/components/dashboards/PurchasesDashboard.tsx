import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RefreshCw, DollarSign, Users, ShoppingBag } from 'lucide-react'
import { PurchasesData, DashboardFilters, FilterOptions } from '../../../../shared/types'
import { ComboChart } from '../charts/ComboChart'
import { DonutChart } from '../charts/DonutChart'
import { BarChart } from '../charts/BarChart'

export function PurchasesDashboard() {
  const [data, setData] = useState<PurchasesData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null)
  const [filters, setFilters] = useState<DashboardFilters>({})

  const loadData = async (currentFilters: DashboardFilters) => {
    setLoading(true)
    setError(null)
    try {
      const result = await window.api.getPurchasesData(currentFilters)
      setData(result)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to load purchases data')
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
          <p>Loading Purchases Analytics...</p>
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
          <h1 className="text-3xl font-bold tracking-tight text-white">Purchases Overview</h1>
          <p className="text-slate-400 mt-1">Goods Received Analytics (Base Currency)</p>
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
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">MTD Spend</CardTitle>
                <DollarSign className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{formatCurrency(data.kpis.monthlySpend)}</div>
                <p className="text-xs text-slate-500 mt-1">Month to Date Spend</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Active Suppliers</CardTitle>
                <Users className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{data.kpis.activeSuppliers}</div>
                <p className="text-xs text-slate-500 mt-1">Suppliers Ordered From MTD</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Total GRNs</CardTitle>
                <ShoppingBag className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{data.kpis.totalGrns}</div>
                <p className="text-xs text-slate-500 mt-1">Goods Received Notes MTD</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
            <Card className="bg-slate-900 border-slate-800 lg:col-span-4 flex flex-col">
              <CardContent className="p-6 flex-grow min-h-[350px]">
                <ComboChart data={data.monthlyTrends} title="Monthly Purchase Spend Trend" />
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800 flex flex-col md:col-span-1 lg:col-span-3">
              <CardContent className="p-6 flex-grow min-h-[350px]">
                <DonutChart data={data.supplierConcentration.map(s => ({ name: s.name, profit: s.value }))} title="Supplier Concentration" valueLabel="Total Purchases" />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-slate-900 border-slate-800 lg:col-span-2 flex flex-col">
              <CardContent className="p-6 flex-grow min-h-[350px]">
                <BarChart data={data.restockFrequency.map(s => ({ name: s.name, quantity: s.value }))} title="Restock Frequency by Department" />
              </CardContent>
            </Card>
          </div>

          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-slate-100">Recent Goods Received</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border border-slate-800">
                <table className="w-full text-sm text-left text-slate-300">
                  <thead className="text-xs uppercase bg-slate-950/50 text-slate-400">
                    <tr>
                      <th className="px-6 py-3 font-medium">GRN ID</th>
                      <th className="px-6 py-3 font-medium">Supplier</th>
                      <th className="px-6 py-3 font-medium">Date</th>
                      <th className="px-6 py-3 font-medium text-right">Exp. GP (Base)</th>
                      <th className="px-6 py-3 font-medium text-right">Exp. GP (Sec)</th>
                      <th className="px-6 py-3 font-medium text-right">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentGrns.map((row, i) => (
                      <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-blue-400">{row.id}</td>
                        <td className="px-6 py-4">{row.supplier}</td>
                        <td className="px-6 py-4">{row.date}</td>
                        <td className={`px-6 py-4 text-right ${row.expectedGpBase < 0 ? 'text-rose-500' : 'text-emerald-400'}`}>{formatCurrency(row.expectedGpBase)}</td>
                        <td className={`px-6 py-4 text-right ${row.expectedGpSec < 0 ? 'text-rose-500' : 'text-emerald-400'}`}>{formatCurrency(row.expectedGpSec)}</td>
                        <td className="px-6 py-4 text-right text-slate-50">{formatCurrency(row.total)}</td>
                      </tr>
                    ))}
                    {data.recentGrns.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-4 text-center text-slate-500">No recent records</td>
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
