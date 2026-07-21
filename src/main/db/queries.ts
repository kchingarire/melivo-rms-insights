import { getDb } from './index'
import { sql } from 'drizzle-orm'
import { DashboardFilters, FilterOptions, Operator } from '../../shared/types'

export async function getFilterOptions(): Promise<FilterOptions> {
  const deptsQuery = await getDb().execute(sql`SELECT departmentid as id, departmentname as name FROM departments ORDER BY departmentname ASC`)
  const catsQuery = await getDb().execute(sql`SELECT categoryid as id, category as name FROM categories ORDER BY category ASC`)
  const prodsQuery = await getDb().execute(sql`SELECT productcode as id, description as name FROM products WHERE enabled = true ORDER BY description ASC LIMIT 1000`)

  return {
    departments: deptsQuery.map((r: any) => ({ id: r.id, name: r.name })),
    categories: catsQuery.map((r: any) => ({ id: r.id, name: r.name })),
    products: prodsQuery.map((r: any) => ({ id: r.id, name: r.name }))
  }
}

export async function getOperators(): Promise<Operator[]> {
  const opQuery = await getDb().execute(sql`
    SELECT o.firstname || ' ' || o.lastname as name, o.username 
    FROM operators o
    JOIN operatorsecurity os ON os.operatorid = o.operatorid
    JOIN securityobjects so ON so.objectid = os.objectid
    WHERE NOT o.blocked 
      AND o.supervisor = true
      AND os.allowaccess = true
      AND so.objectname = 'salesreports'
    ORDER BY o.firstname ASC
  `)
  return opQuery.map((r: any) => ({ username: r.username, name: r.name }))
}

export async function verifyLogin(username: string, password: string): Promise<boolean> {
  const loginQuery = await getDb().execute(sql`
    SELECT passwd2 = md5(md5(${password})) as is_valid 
    FROM operators 
    WHERE username = ${username}
  `)
  if (loginQuery.length === 0) return false
  return !!loginQuery[0].is_valid
}

export async function getSalesKPIs(filters?: DashboardFilters): Promise<any> {
  // Build dynamic WHERE clauses
  const deptFilter = filters?.departmentId ? sql` AND p.departmentid = ${filters.departmentId}` : sql``
  const catFilter = filters?.categoryId ? sql` AND p.categoryid = ${filters.categoryId}` : sql``
  const prodFilter = filters?.productId ? sql` AND d.productcode = ${filters.productId}` : sql``

  const existsFilter = (filters?.departmentId || filters?.categoryId || filters?.productId)
    ? sql` AND EXISTS (
        SELECT 1 FROM saledetails d 
        JOIN products p ON d.productcode = p.productcode 
        WHERE d.saleid = s.saleid AND d.returned = false ${deptFilter} ${catFilter} ${prodFilter}
      )`
    : sql``

  // 1. Calculate Daily KPIs (Current Date)
  const kpiSalesQueryPromise = getDb().execute(sql`
    SELECT 
      SUM(CASE WHEN s.saledate >= CURRENT_DATE THEN s.stdsubtotal ELSE 0 END) as daily_sales,
      SUM(CASE WHEN s.saledate >= date_trunc('month', CURRENT_DATE) THEN s.stdsubtotal ELSE 0 END) as monthly_sales
    FROM sales s
    WHERE s.salestate <> 'incomplete' AND s.returned = false 
    AND s.saledate >= date_trunc('month', CURRENT_DATE)
    ${existsFilter}
  `)

  const kpiProfitQueryPromise = getDb().execute(sql`
    SELECT 
      SUM(CASE WHEN s.saledate >= CURRENT_DATE THEN d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice) ELSE 0 END) as daily_profit,
      SUM(CASE WHEN s.saledate >= date_trunc('month', CURRENT_DATE) THEN d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice) ELSE 0 END) as monthly_profit
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    WHERE s.salestate <> 'incomplete' AND s.returned = false AND d.returned = false
    AND s.saledate >= date_trunc('month', CURRENT_DATE)
    ${deptFilter} ${catFilter} ${prodFilter}
  `)

  const extraKpiQueryPromise = getDb().execute(sql`
    SELECT 
      SUM(s.stdsubtotal) / NULLIF(COUNT(DISTINCT s.saleid), 0) as atv,
      SUM(d.quantity) / NULLIF(COUNT(DISTINCT s.saleid), 0) as items_per_sale
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    WHERE s.salestate <> 'incomplete' AND s.returned = false AND d.returned = false
    AND s.saledate >= CURRENT_DATE - INTERVAL '3 months'
    ${deptFilter} ${catFilter} ${prodFilter}
  `)

  const returnRateQueryPromise = getDb().execute(sql`
    SELECT 
      (SUM(CASE WHEN d.returned = true THEN 1 ELSE 0 END)::float / NULLIF(COUNT(*), 0)) * 100 as return_rate
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    WHERE s.salestate <> 'incomplete' AND s.saledate >= CURRENT_DATE - INTERVAL '3 months' ${deptFilter} ${catFilter} ${prodFilter}
  `)

  const [
    kpiSalesQuery, kpiProfitQuery, extraKpiQuery, returnRateQuery
  ] = await Promise.all([
    kpiSalesQueryPromise, kpiProfitQueryPromise, extraKpiQueryPromise, returnRateQueryPromise
  ])

  const salesRow = kpiSalesQuery[0] as any
  const profitRow = kpiProfitQuery[0] as any
  const extraRow = extraKpiQuery[0] as any
  const returnRateRow = returnRateQuery[0] as any

  return {
    kpis: {
      dailySales: parseFloat(salesRow?.daily_sales || 0),
      dailySalesChangePct: 0,
      monthlySales: parseFloat(salesRow?.monthly_sales || 0),
      monthlySalesChangePct: 0,
      dailyGrossProfit: parseFloat(profitRow?.daily_profit || 0),
      dailyGrossProfitChangePct: 0,
      monthlyGrossProfit: parseFloat(profitRow?.monthly_profit || 0),
      monthlyGrossProfitChangePct: 0,
      averageTransactionValue: parseFloat(extraRow?.atv || 0),
      itemsPerSale: parseFloat(extraRow?.items_per_sale || 0),
      returnRate: parseFloat(returnRateRow?.return_rate || 0)
    }
  }
}

export async function getSalesCharts(filters?: DashboardFilters): Promise<any> {
  const deptFilter = filters?.departmentId ? sql` AND p.departmentid = ${filters.departmentId}` : sql``
  const catFilter = filters?.categoryId ? sql` AND p.categoryid = ${filters.categoryId}` : sql``
  const prodFilter = filters?.productId ? sql` AND d.productcode = ${filters.productId}` : sql``

  const detailsWhere = sql`s.salestate <> 'incomplete' AND s.returned = false AND d.returned = false ${deptFilter} ${catFilter} ${prodFilter}`
  const threeMonthsWhere = sql`${detailsWhere} AND s.saledate >= CURRENT_DATE - INTERVAL '3 months'`

  // 2. Daily Trends
  const dailyTrendsQueryPromise = getDb().execute(sql`
    SELECT 
      to_char(s.saledate, 'YYYY-MM-DD') as date_label,
      SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))) as turnover,
      SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) as gross_profit,
      (SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) / NULLIF(SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))), 0)) * 100 as margin_pct
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    WHERE ${detailsWhere} AND s.saledate >= CURRENT_DATE - INTERVAL '14 days'
    GROUP BY date_label
    ORDER BY date_label DESC
    LIMIT 14
  `)

  // 3. Monthly Trends
  const monthlyTrendsQueryPromise = getDb().execute(sql`
    SELECT 
      to_char(s.saledate, 'YYYY-MM') as date_label,
      SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))) as turnover,
      SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) as gross_profit,
      (SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) / NULLIF(SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))), 0)) * 100 as margin_pct
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    WHERE ${detailsWhere} AND s.saledate >= date_trunc('month', CURRENT_DATE) - INTERVAL '11 months'
    GROUP BY date_label
    ORDER BY date_label DESC
    LIMIT 12
  `)

  // 4. Top Selling by Value
  const topValueQueryPromise = getDb().execute(sql`
    SELECT 
      p.description as product_name,
      SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))) as turnover,
      SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) as gross_profit,
      (SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) / NULLIF(SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))), 0)) * 100 as margin_pct
    FROM saledetails d
    JOIN products p ON d.productcode = p.productcode
    JOIN sales s ON d.saleid = s.saleid
    WHERE ${threeMonthsWhere}
    GROUP BY p.description
    ORDER BY turnover DESC
    LIMIT 5
  `)

  // 5. Most Profitable Products
  const mostProfitableQueryPromise = getDb().execute(sql`
    SELECT 
      p.description as product_name,
      SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) as gross_profit
    FROM saledetails d
    JOIN products p ON d.productcode = p.productcode
    JOIN sales s ON d.saleid = s.saleid
    WHERE ${threeMonthsWhere}
    GROUP BY p.description
    ORDER BY gross_profit DESC
    LIMIT 5
  `)

  // 6. Top Selling by Quantity
  const topQtyQueryPromise = getDb().execute(sql`
    SELECT 
      p.description as product_name,
      SUM(d.quantity) as total_qty
    FROM saledetails d
    JOIN products p ON d.productcode = p.productcode
    JOIN sales s ON d.saleid = s.saleid
    WHERE ${threeMonthsWhere}
    GROUP BY p.description
    ORDER BY total_qty DESC
    LIMIT 5
  `)

  // 7. Peak Trading Hours
  const peakHoursQueryPromise = getDb().execute(sql`
    SELECT 
      lpad(extract(hour from s.saledate)::text, 2, '0') || ':00' as hour_label,
      SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))) as value
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    WHERE ${threeMonthsWhere}
    GROUP BY hour_label
    ORDER BY hour_label ASC
  `)

  // 8. Sales By Operator
  const operatorQueryPromise = getDb().execute(sql`
    SELECT 
      o.firstname || ' ' || o.lastname as name,
      SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))) as value
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    JOIN operators o ON s.operatorid = o.operatorid
    WHERE ${threeMonthsWhere}
    GROUP BY name
    ORDER BY value DESC
    LIMIT 10
  `)

  const [
    dailyTrendsQuery, monthlyTrendsQuery, 
    topValueQuery, mostProfitableQuery, topQtyQuery, 
    peakHoursQuery, operatorQuery
  ] = await Promise.all([
    dailyTrendsQueryPromise, monthlyTrendsQueryPromise,
    topValueQueryPromise, mostProfitableQueryPromise, topQtyQueryPromise, 
    peakHoursQueryPromise, operatorQueryPromise
  ])

  return {
    dailyTrends: dailyTrendsQuery.reverse().map((r: any) => ({
      dateOrLabel: r.date_label,
      grossProfit: parseFloat(r.gross_profit || 0),
      turnover: parseFloat(r.turnover || 0),
      marginPct: parseFloat(r.margin_pct || 0)
    })),
    monthlyTrends: monthlyTrendsQuery.reverse().map((r: any) => ({
      dateOrLabel: r.date_label,
      grossProfit: parseFloat(r.gross_profit || 0),
      turnover: parseFloat(r.turnover || 0),
      marginPct: parseFloat(r.margin_pct || 0)
    })),
    topSellingByValue: topValueQuery.map((r: any) => ({
      dateOrLabel: r.product_name,
      grossProfit: parseFloat(r.gross_profit || 0),
      turnover: parseFloat(r.turnover || 0),
      marginPct: parseFloat(r.margin_pct || 0)
    })),
    mostProfitableProducts: mostProfitableQuery.map((r: any) => ({
      name: r.product_name,
      profit: parseFloat(r.gross_profit || 0)
    })),
    topSellingByQuantity: topQtyQuery.map((r: any) => ({
      name: r.product_name,
      quantity: parseFloat(r.total_qty || 0)
    })),
    peakTradingHours: peakHoursQuery.map((r: any) => ({
      name: r.hour_label,
      value: parseFloat(r.value || 0)
    })),
    salesByOperator: operatorQuery.map((r: any) => ({
      name: r.name,
      value: parseFloat(r.value || 0)
    }))
  }
}

export async function getSalesPeriodData(filters: DashboardFilters = {}): Promise<SalesPeriodData> {
  const { departmentId, categoryId, productId, startDate, endDate } = filters
  const start = startDate ? sql`${startDate}` : sql`current_date - interval '30 days'`
  // Append 23:59:59 to endDate if provided, else use current timestamp
  const end = endDate ? sql`${endDate + ' 23:59:59'}` : sql`current_date + interval '1 day'`

  const deptFilter = departmentId ? sql` AND p.departmentid = ${departmentId}` : sql``
  const catFilter = categoryId ? sql` AND p.categoryid = ${categoryId}` : sql``
  const prodFilter = productId ? sql` AND d.productcode = ${productId}` : sql``

  const detailsWhere = sql`s.salestate <> 'incomplete' AND s.returned = false AND d.returned = false ${deptFilter} ${catFilter} ${prodFilter}`
  const dateWhere = sql`${detailsWhere} AND s.saledate >= ${start} AND s.saledate <= ${end}`

  const deptPromise = getDb().execute(sql`
    SELECT 
      dep.departmentname as label,
      SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))) as turnover,
      SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) as gross_profit,
      (SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) / NULLIF(SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))), 0)) * 100 as margin_pct
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    JOIN departments dep ON p.departmentid = dep.departmentid
    WHERE ${dateWhere}
    GROUP BY dep.departmentid, dep.departmentname
    ORDER BY turnover DESC
  `)

  const catPromise = getDb().execute(sql`
    SELECT 
      cat.category as label,
      SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))) as turnover,
      SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) as gross_profit,
      (SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) / NULLIF(SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))), 0)) * 100 as margin_pct
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    JOIN categories cat ON p.categoryid = cat.categoryid
    WHERE ${dateWhere}
    GROUP BY cat.categoryid, cat.category
    ORDER BY turnover DESC
  `)

  const prodPromise = getDb().execute(sql`
    SELECT 
      p.description as label,
      SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))) as turnover,
      SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) as gross_profit,
      (SUM(d.quantity * ((d.stdunitprice / (1 + (d.stdvat / 100))) - d.stdlatecostprice)) / NULLIF(SUM(d.quantity * (d.stdunitprice / (1 + (d.stdvat / 100)))), 0)) * 100 as margin_pct
    FROM sales s
    JOIN saledetails d ON s.saleid = d.saleid
    JOIN products p ON d.productcode = p.productcode
    WHERE ${dateWhere}
    GROUP BY p.productcode, p.description
    ORDER BY turnover DESC
    LIMIT 20
  `)

  const [deptRes, catRes, prodRes] = await Promise.all([deptPromise, catPromise, prodPromise])

  const mapResult = (res: any[]) => res.map(r => ({
    dateOrLabel: r.label,
    turnover: parseFloat(r.turnover || 0),
    grossProfit: parseFloat(r.gross_profit || 0),
    marginPct: parseFloat(r.margin_pct || 0)
  }))

  return {
    salesByDepartment: mapResult(deptRes as any[]),
    salesByCategory: mapResult(catRes as any[]),
    salesByProduct: mapResult(prodRes as any[])
  }
}
