import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, RefreshCw } from 'lucide-react'
import { SalesPeriodData, DashboardFilters, FilterOptions } from '../../../../shared/types'
import { ComboChart } from '../charts/ComboChart'

export function SalesPeriodDashboard() {
  const [data, setData] = useState<SalesPeriodData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null)
  
  const [filters, setFilters] = useState<DashboardFilters>(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    };
  });

  const loadData = async (currentFilters: DashboardFilters) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await window.api.getSalesPeriodData(currentFilters)
      setData(result)
    } catch (err: any) {
      console.error('Data Error:', err)
      setError(err.message || 'Failed to load sales period data')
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

  const handleExportPDF = async () => {
    try {
      const response = await window.api.generatePdf()
      if (response.success) {
        alert(`PDF Generated: ${response.filePath}`)
      } else {
        alert('Failed to generate PDF')
      }
    } catch (err) {
      console.error(err)
      alert('Error generating PDF')
    }
  }

  if (loading && !data) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
          <p>Loading Sales Period Data...</p>
        </div>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-50">
        <div className="flex flex-col items-center space-y-4 text-red-500">
          <p>Error: {error}</p>
          <Button onClick={() => loadData(filters)} variant="outline" className="text-slate-50 border-slate-50">
            Retry Connection
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-50 font-sans">
      <div className="flex flex-col space-y-6 max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Sales by Period</h1>
            <p className="text-slate-400 mt-1">Custom Period Analytics Dashboard</p>
          </div>
          <div className="flex space-x-3 print:hidden">
            <Button onClick={() => loadData(filters)} variant="outline" className="bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800">
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={handleExportPDF} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex space-x-4 print:hidden bg-slate-900 border border-slate-800 p-4 rounded-lg flex-wrap gap-y-4">
          <div className="flex flex-col space-y-1">
            <label className="text-xs text-slate-400 font-medium uppercase tracking-wider">Start Date</label>
            <input 
              type="date" 
              value={filters.startDate || ''} 
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block w-40 p-2.5 outline-none [color-scheme:dark]"
            />
          </div>
          <div className="flex flex-col space-y-1">
            <label className="text-xs text-slate-400 font-medium uppercase tracking-wider">End Date</label>
            <input 
              type="date" 
              value={filters.endDate || ''} 
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block w-40 p-2.5 outline-none [color-scheme:dark]"
            />
          </div>

          {filterOptions && (
            <>
              <div className="flex flex-col space-y-1">
                <label className="text-xs text-slate-400 font-medium uppercase tracking-wider">Department</label>
                <select 
                  value={filters.departmentId || ''} 
                  onChange={(e) => handleFilterChange('departmentId', e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block w-40 p-2.5 outline-none"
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
                  className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block w-40 p-2.5 outline-none"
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
                  className="bg-slate-950 border border-slate-800 text-slate-200 text-sm rounded-md focus:ring-blue-500 focus:border-blue-500 block w-56 p-2.5 outline-none"
                >
                  <option value="">All Products</option>
                  {filterOptions.products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>

        {/* Charts */}
        {data && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="bg-slate-900 border-slate-800 lg:col-span-2">
              <CardContent className="p-6">
                <ComboChart data={data.salesByDepartment} title="Sales By Department" />
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-6">
                <ComboChart data={data.salesByCategory} title="Sales By Category" />
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-6">
                <ComboChart data={data.salesByProduct} title="Sales By Product (Top 20)" />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
