import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download, RefreshCw, DollarSign, TrendingUp, BarChart2, Activity } from 'lucide-react'
import { SalesKPIData, SalesChartsData, DashboardFilters, FilterOptions } from '../../../../shared/types'
import { ComboChart } from '../charts/ComboChart'
import { DonutChart } from '../charts/DonutChart'
import { BarChart } from '../charts/BarChart'

export function SalesDashboard() {
  const [kpiData, setKpiData] = useState<SalesKPIData | null>(null)
  const [chartsData, setChartsData] = useState<SalesChartsData | null>(null)
  const [kpiLoading, setKpiLoading] = useState<boolean>(true)
  const [chartsLoading, setChartsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null)
  const [filters, setFilters] = useState<DashboardFilters>({})

  const loadData = async (currentFilters: DashboardFilters) => {
    setKpiLoading(true)
    setChartsLoading(true)
    setError(null)
    
    // Fire both requests
    window.api.getSalesKPIs(currentFilters).then(result => {
      setKpiData(result)
      setKpiLoading(false)
    }).catch(err => {
      console.error('KPI Error:', err)
      setError(err.message || 'Failed to load KPI data')
      setKpiLoading(false)
    })

    window.api.getSalesCharts(currentFilters).then(result => {
      setChartsData(result)
      setChartsLoading(false)
    }).catch(err => {
      console.error('Charts Error:', err)
      setError(prev => prev ? `${prev} | ${err.message}` : (err.message || 'Failed to load chart data'))
      setChartsLoading(false)
    })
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
      console.log('PDF Generation:', response)
      alert(response.success ? `PDF Generated: ${response.filePath}` : 'Failed to generate PDF')
    } catch (err) {
      console.error(err)
      alert('Error generating PDF')
    }
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val)
  }

  const ChartLoader = () => (
    <div className="flex items-center justify-center h-full w-full min-h-[300px]">
      <div className="flex flex-col items-center space-y-4">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-500/50" />
        <p className="text-sm text-slate-500">Loading chart data...</p>
      </div>
    </div>
  )

  if (kpiLoading && !kpiData) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
          <p>Loading Dashboard Analytics...</p>
        </div>
      </div>
    )
  }

  if (error && !kpiData && !chartsData) {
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
            <h1 className="text-3xl font-bold tracking-tight text-white">Sales Overview</h1>
            <p className="text-slate-400 mt-1">Legacy Analytics Dashboard (Base Currency)</p>
          </div>
          <div className="flex space-x-3 print:hidden">
            <Button onClick={() => loadData(filters)} variant="outline" className="bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800">
              <RefreshCw className={`mr-2 h-4 w-4 ${(kpiLoading || chartsLoading) ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={handleExportPDF} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        {filterOptions && (
          <div className="flex space-x-4 print:hidden bg-slate-900 border border-slate-800 p-4 rounded-lg">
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

        {/* KPI Scorecards */}
        {kpiData && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Daily Sales</CardTitle>
                <DollarSign className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{formatCurrency(kpiData.kpis.dailySales)}</div>
                <p className="text-xs text-slate-500 mt-1">Today's Total Turnover</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Monthly Sales</CardTitle>
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{formatCurrency(kpiData.kpis.monthlySales)}</div>
                <p className="text-xs text-slate-500 mt-1">MTD Total Turnover</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Daily Profit</CardTitle>
                <Activity className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{formatCurrency(kpiData.kpis.dailyGrossProfit)}</div>
                <p className="text-xs text-slate-500 mt-1">Today's Gross Profit</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Monthly Profit</CardTitle>
                <BarChart2 className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{formatCurrency(kpiData.kpis.monthlyGrossProfit)}</div>
                <p className="text-xs text-slate-500 mt-1">MTD Gross Profit</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Secondary KPI Scorecards */}
        {kpiData && (
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Avg Transaction Value</CardTitle>
                <Activity className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{formatCurrency(kpiData.kpis.averageTransactionValue)}</div>
                <p className="text-xs text-slate-500 mt-1">Spend per checkout</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Items per Sale</CardTitle>
                <BarChart2 className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{kpiData.kpis.itemsPerSale.toFixed(1)}</div>
                <p className="text-xs text-slate-500 mt-1">Average basket size</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Return Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-rose-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-50">{kpiData.kpis.returnRate.toFixed(2)}%</div>
                <p className="text-xs text-slate-500 mt-1">Percentage of items returned</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Charts Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          {/* Daily Trends - Spans 4 columns */}
          <Card className="bg-slate-900 border-slate-800 lg:col-span-4 flex flex-col">
            <CardContent className="p-6 flex-grow min-h-[350px]">
              {chartsLoading ? <ChartLoader /> : chartsData && (
                <ComboChart data={chartsData.dailyTrends} title="Daily Revenue & Margin Trends (Last 14 Days)" />
              )}
            </CardContent>
          </Card>

          {/* Most Profitable Products - Spans 3 columns */}
          <Card className="bg-slate-900 border-slate-800 lg:col-span-3 flex flex-col">
            <CardContent className="p-6 flex-grow min-h-[350px]">
              {chartsLoading ? <ChartLoader /> : chartsData && (
                <DonutChart data={chartsData.mostProfitableProducts} title="Top Profit Drivers" />
              )}
            </CardContent>
          </Card>

          {/* Monthly Trends - Spans 4 columns */}
          <Card className="bg-slate-900 border-slate-800 lg:col-span-4 flex flex-col">
            <CardContent className="p-6 flex-grow min-h-[350px]">
              {chartsLoading ? <ChartLoader /> : chartsData && (
                <ComboChart data={chartsData.monthlyTrends} title="Monthly Revenue & Margin Trends (Last 12 Months)" />
              )}
            </CardContent>
          </Card>

          {/* Top Selling By Quantity - Spans 3 columns */}
          <Card className="bg-slate-900 border-slate-800 lg:col-span-3 flex flex-col">
            <CardContent className="p-6 flex-grow min-h-[350px]">
              {chartsLoading ? <ChartLoader /> : chartsData && (
                <BarChart data={chartsData.topSellingByQuantity} title="Top Volume Drivers (Quantity)" />
              )}
            </CardContent>
          </Card>

          {/* Peak Trading Hours - Spans 4 columns */}
          <Card className="bg-slate-900 border-slate-800 lg:col-span-4 flex flex-col">
            <CardContent className="p-6 flex-grow min-h-[350px]">
              {chartsLoading ? <ChartLoader /> : chartsData && (
                <BarChart data={chartsData.peakTradingHours.map(d => ({ name: d.name, quantity: d.value }))} title="Peak Trading Hours (Turnover)" />
              )}
            </CardContent>
          </Card>

          {/* Sales by Operator - Spans 3 columns */}
          <Card className="bg-slate-900 border-slate-800 lg:col-span-3 flex flex-col">
            <CardContent className="p-6 flex-grow min-h-[350px]">
              {chartsLoading ? <ChartLoader /> : chartsData && (
                <DonutChart data={chartsData.salesByOperator.map(d => ({ name: d.name, profit: d.value }))} title="Sales By Operator" />
              )}
            </CardContent>
          </Card>
          {/* End of Charts */}
        </div>

        {/* Sales Data Table */}
        {chartsData && (
          <div className="mt-8">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg font-medium text-slate-100">Daily Sales Breakdown (Last 14 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-md border border-slate-800">
                  <table className="w-full text-sm text-left text-slate-300">
                    <thead className="text-xs uppercase bg-slate-950/50 text-slate-400">
                      <tr>
                        <th className="px-6 py-3 font-medium">Date</th>
                        <th className="px-6 py-3 font-medium text-right">Turnover</th>
                        <th className="px-6 py-3 font-medium text-right">Gross Profit</th>
                        <th className="px-6 py-3 font-medium text-right">Margin %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {chartsData.dailyTrends.map((row, i) => (
                        <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-4">{row.dateOrLabel}</td>
                          <td className="px-6 py-4 text-right">{formatCurrency(row.turnover)}</td>
                          <td className="px-6 py-4 text-right text-amber-500">{formatCurrency(row.grossProfit)}</td>
                          <td className="px-6 py-4 text-right text-emerald-400">{row.marginPct.toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

      </div>
    </div>
  )
}
