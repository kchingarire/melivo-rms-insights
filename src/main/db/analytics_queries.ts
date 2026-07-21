import { getDb } from './index'
import { sql } from 'drizzle-orm'
import { PurchasesData, InventoryData, DashboardFilters } from '../../shared/types'

export async function getPurchasesData(filters?: DashboardFilters): Promise<PurchasesData> {
  const currentMonthStr = new Date().toISOString().substring(0, 7)

  // Build dynamic filters for goodsreceived
  // Department filter sits directly on goodsreceived
  const deptFilter = filters?.departmentId ? sql` AND departmentid = ${filters.departmentId}` : sql``
  
  // Category and Product filters require joining grndetails and products
  // We'll use EXISTS to filter the GRN if it contains any matched products
  let existsFilter = sql``
  if (filters?.categoryId || filters?.productId) {
    const catCond = filters?.categoryId ? sql` AND p.categoryid = ${filters.categoryId}` : sql``
    const prodCond = filters?.productId ? sql` AND p.productcode = ${filters.productId}` : sql``
    existsFilter = sql` AND EXISTS (
      SELECT 1 FROM grndetails gd
      JOIN products p ON gd.productcode = p.productcode
      WHERE gd.grnid = g.grnid ${catCond} ${prodCond}
    )`
  }

  // Goods Received metrics
  const kpiQuery = await getDb().execute(sql`
    SELECT 
      SUM(CASE WHEN to_char(g.receiptdate, 'YYYY-MM') = ${currentMonthStr} THEN g.stdsubtotal ELSE 0 END) as monthly_spend,
      COUNT(DISTINCT g.supplierid) as active_suppliers,
      COUNT(g.grnid) as total_grns
    FROM goodsreceived g
    WHERE g.receiptdate >= date_trunc('month', current_date) ${deptFilter} ${existsFilter}
  `)

  const row = kpiQuery[0] as any
  const kpis = {
    monthlySpend: parseFloat(row.monthly_spend || 0),
    monthlySpendChangePct: 0,
    activeSuppliers: parseInt(row.active_suppliers || 0),
    totalGrns: parseInt(row.total_grns || 0)
  }

  // Monthly Purchase Trends
  const monthlyTrendsQuery = await getDb().execute(sql`
    SELECT 
      to_char(g.receiptdate, 'YYYY-MM') as date_label,
      SUM(g.stdsubtotal) as turnover
    FROM goodsreceived g
    WHERE g.receiptdate >= date_trunc('month', current_date) - interval '1 year' ${deptFilter} ${existsFilter}
    GROUP BY date_label
    ORDER BY date_label DESC
    LIMIT 12
  `)

  const monthlyTrends = monthlyTrendsQuery.reverse().map((r: any) => ({
    dateOrLabel: r.date_label,
    grossProfit: 0,
    turnover: parseFloat(r.turnover || 0),
    marginPct: 0
  }))

  // Top Suppliers
  const topSuppliersQuery = await getDb().execute(sql`
    SELECT 
      s.companyname as name,
      SUM(g.stdsubtotal) as spend
    FROM goodsreceived g
    JOIN suppliers s ON g.supplierid = s.supplierid
    WHERE g.receiptdate >= date_trunc('year', current_date) ${deptFilter} ${existsFilter}
    GROUP BY s.companyname
    ORDER BY spend DESC
    LIMIT 5
  `)

  const topSuppliers = topSuppliersQuery.map((r: any) => ({
    name: r.name,
    spend: parseFloat(r.spend || 0)
  }))

  // Recent GRNs
  const recentGrnsQuery = await getDb().execute(sql`
    SELECT 
      g.grnid as id,
      s.companyname as supplier,
      to_char(g.receiptdate, 'YYYY-MM-DD') as date,
      g.stdsubtotal as total,
      (
        SELECT SUM((gd.quantity * p.stdpriceex1) - gd.stdcostprice)
        FROM grndetails gd
        JOIN products p ON gd.productcode = p.productcode
        WHERE gd.grnid = g.grnid
      ) as expected_gp_base,
      (
        SELECT SUM((gd.quantity * p.sellingprice1) - gd.costprice)
        FROM grndetails gd
        JOIN products p ON gd.productcode = p.productcode
        WHERE gd.grnid = g.grnid
      ) as expected_gp_sec
    FROM goodsreceived g
    JOIN suppliers s ON g.supplierid = s.supplierid
    WHERE 1=1 ${deptFilter} ${existsFilter}
    ORDER BY g.receiptdate DESC
    LIMIT 10
  `)

  const recentGrns = recentGrnsQuery.map((r: any) => ({
    id: r.id,
    supplier: r.supplier,
    date: r.date,
    total: parseFloat(r.total || 0),
    expectedGpBase: parseFloat(r.expected_gp_base || 0),
    expectedGpSec: parseFloat(r.expected_gp_sec || 0)
  }))

  const supplierConcentration = topSuppliersQuery.map((r: any) => ({
    name: r.name,
    value: parseFloat(r.spend || 0)
  }))

  const restockQuery = await getDb().execute(sql`
    SELECT 
      d.departmentname as name,
      COUNT(g.grnid) as value
    FROM goodsreceived g
    JOIN departments d ON g.departmentid = d.departmentid
    WHERE g.receiptdate >= date_trunc('year', current_date) ${deptFilter} ${existsFilter}
    GROUP BY d.departmentname
    ORDER BY value DESC
  `)

  const restockFrequency = restockQuery.map((r: any) => ({
    name: r.name,
    value: parseFloat(r.value || 0)
  }))

  return {
    kpis,
    monthlyTrends,
    topSuppliers,
    recentGrns,
    supplierConcentration,
    restockFrequency
  }
}

export async function getInventoryData(filters?: DashboardFilters): Promise<InventoryData> {
  const deptFilter = filters?.departmentId ? sql` AND p.departmentid = ${filters.departmentId}` : sql``
  const catFilter = filters?.categoryId ? sql` AND p.categoryid = ${filters.categoryId}` : sql``
  const prodFilter = filters?.productId ? sql` AND p.productcode = ${filters.productId}` : sql``
  const filtersSql = sql`${deptFilter} ${catFilter} ${prodFilter}`

  // Valuation uses unitsinstock * lateststdcostprice
  const kpiQuery = await getDb().execute(sql`
    SELECT 
      SUM(p.unitsinstock * p.lateststdcostprice) as total_valuation,
      SUM(p.unitsinstock) as total_units,
      SUM(CASE WHEN p.unitsinstock <= p.minstockonhand AND p.unitsinstock > 0 THEN 1 ELSE 0 END) as low_stock_count,
      SUM(CASE WHEN p.unitsinstock <= 0 THEN 1 ELSE 0 END) as out_of_stock_count
    FROM products p
    WHERE p.enabled = true AND p.sellable = true ${filtersSql}
  `)

  const row = kpiQuery[0] as any
  
  // Calculate GMROI and Turnover using 30-day trailing COGS and GP
  const gmroiQuery = await getDb().execute(sql`
    SELECT 
      SUM(d.quantity * d.stdlatecostprice) as total_cogs,
      SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) as total_gp
    FROM saledetails d
    JOIN sales s ON d.saleid = s.saleid
    JOIN products p ON d.productcode = p.productcode
    WHERE s.salestate <> 'incomplete' AND s.saledate >= current_date - interval '30 days' ${filtersSql}
  `)
  
  const gmroiRow = gmroiQuery[0] as any
  const totalValuation = parseFloat(row.total_valuation || 0)
  const totalCogs30 = parseFloat(gmroiRow?.total_cogs || 0)
  const totalGp30 = parseFloat(gmroiRow?.total_gp || 0)

  const kpis = {
    totalValuation,
    totalUnits: parseFloat(row.total_units || 0),
    lowStockCount: parseInt(row.low_stock_count || 0),
    outOfStockCount: parseInt(row.out_of_stock_count || 0),
    inventoryTurnover: totalValuation > 0 ? (totalCogs30 * 12) / totalValuation : 0,
    gmroi: totalValuation > 0 ? (totalGp30 * 12) / totalValuation : 0
  }

  // Valuation by Department
  const deptQuery = await getDb().execute(sql`
    SELECT 
      d.departmentname as name,
      SUM(p.unitsinstock * p.lateststdcostprice) as value
    FROM products p
    JOIN departments d ON p.departmentid = d.departmentid
    WHERE p.enabled = true ${filtersSql}
    GROUP BY d.departmentname
    ORDER BY value DESC
  `)

  const valuationByDepartment = deptQuery.map((r: any) => ({
    name: r.name,
    value: parseFloat(r.value || 0)
  }))

  // Valuation by Category
  const catQuery = await getDb().execute(sql`
    SELECT 
      c.category as name,
      SUM(p.unitsinstock * p.lateststdcostprice) as value
    FROM products p
    JOIN categories c ON p.categoryid = c.categoryid
    WHERE p.enabled = true ${filtersSql}
    GROUP BY c.category
    ORDER BY value DESC
  `)

  const valuationByCategory = catQuery.map((r: any) => ({
    name: r.name,
    value: parseFloat(r.value || 0)
  }))

  // Low Stock Alerts
  const lowStockQuery = await getDb().execute(sql`
    SELECT 
      p.productcode as code,
      p.description as name,
      p.unitsinstock as stock,
      p.minstockonhand as reorder
    FROM products p
    WHERE p.enabled = true AND p.unitsinstock <= p.minstockonhand AND p.minstockonhand > 0 ${filtersSql}
    ORDER BY p.unitsinstock ASC
    LIMIT 20
  `)

  const lowStockAlerts = lowStockQuery.map((r: any) => ({
    code: r.code,
    name: r.name,
    stock: parseFloat(r.stock || 0),
    reorder: parseFloat(r.reorder || 0)
  }))

  // Dead Stock
  const deadStockQuery = await getDb().execute(sql`
    SELECT 
      p.description as name,
      p.unitsinstock * p.lateststdcostprice as value
    FROM products p
    WHERE p.enabled = true AND p.sellable = true AND p.unitsinstock > 0 ${filtersSql}
      AND NOT EXISTS (
        SELECT 1 FROM saledetails d
        JOIN sales s ON d.saleid = s.saleid
        WHERE d.productcode = p.productcode AND s.saledate >= current_date - interval '90 days'
      )
    ORDER BY value DESC
    LIMIT 10
  `)

  const deadStock = deadStockQuery.map((r: any) => ({
    name: r.name,
    value: parseFloat(r.value || 0)
  }))

  // Top Overstocked
  const overstockedQuery = await getDb().execute(sql`
    SELECT 
      p.description as name,
      p.unitsinstock * p.lateststdcostprice as value
    FROM products p
    WHERE p.enabled = true AND p.sellable = true ${filtersSql}
    ORDER BY value DESC
    LIMIT 10
  `)

  const topOverstocked = overstockedQuery.map((r: any) => ({
    name: r.name,
    value: parseFloat(r.value || 0)
  }))

  return {
    kpis,
    valuationByDepartment,
    valuationByCategory,
    lowStockAlerts,
    deadStock,
    topOverstocked
  }
}
