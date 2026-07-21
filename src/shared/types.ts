export interface KPIData {
  dailySales: number;
  dailySalesChangePct: number;
  monthlySales: number;
  monthlySalesChangePct: number;
  dailyGrossProfit: number;
  dailyGrossProfitChangePct: number;
  monthlyGrossProfit: number;
  monthlyGrossProfitChangePct: number;
}

export interface ChartDataPoint {
  dateOrLabel: string;
  grossProfit: number;
  turnover: number;
  marginPct: number;
}

export interface SalesKPIData {
  kpis: KPIData & {
    averageTransactionValue: number;
    itemsPerSale: number;
    returnRate: number;
  };
}

export interface SalesChartsData {
  dailyTrends: ChartDataPoint[];
  monthlyTrends: ChartDataPoint[];
  topSellingByValue: ChartDataPoint[];
  mostProfitableProducts: { name: string; profit: number }[];
  topSellingByQuantity: { name: string; quantity: number }[];
  peakTradingHours: { name: string; value: number }[];
  salesByOperator: { name: string; value: number }[];
}

export type DashboardData = SalesKPIData & SalesChartsData;

export interface DashboardFilters {
  departmentId?: string | number;
  categoryId?: string | number;
  productId?: string;
  startDate?: string;
  endDate?: string;
}

export interface FilterItem {
  id: string | number;
  name: string;
}

export interface SalesPeriodData {
  salesByDepartment: ChartDataPoint[];
  salesByCategory: ChartDataPoint[];
  salesByProduct: ChartDataPoint[];
}

export interface PurchasesData {
  kpis: {
    monthlySpend: number;
    monthlySpendChangePct: number;
    activeSuppliers: number;
    totalGrns: number;
  };
  monthlyTrends: ChartDataPoint[];
  topSuppliers: { name: string; spend: number }[];
  recentGrns: { id: string; supplier: string; date: string; total: number; expectedGpBase: number; expectedGpSec: number }[];
  supplierConcentration: { name: string; value: number }[];
  restockFrequency: { name: string; value: number }[];
}

export interface InventoryData {
  kpis: {
    totalValuation: number;
    totalUnits: number;
    lowStockCount: number;
    outOfStockCount: number;
    inventoryTurnover: number;
    gmroi: number;
  };
  valuationByDepartment: { name: string; value: number }[];
  valuationByCategory: { name: string; value: number }[];
  lowStockAlerts: { code: string; name: string; stock: number; reorder: number }[];
  deadStock: { name: string; value: number }[];
  topOverstocked: { name: string; value: number }[];
}

export interface FilterOptions {
  departments: FilterItem[];
  categories: FilterItem[];
  products: FilterItem[];
}

export interface CompanyProfile {
  id: string;
  companyName: string;
  databaseName: string;
  hostname: string;
  port: string;
  overrideDefaults: boolean;
  username?: string;
  password?: string;
}

export interface Operator {
  username: string;
  name: string;
}

export enum IpcChannels {
  GET_DASHBOARD_DATA = 'db:get-dashboard-data',
  GET_SALES_KPIS = 'db:get-sales-kpis',
  GET_SALES_CHARTS = 'db:get-sales-charts',
  GET_FILTER_OPTIONS = 'db:get-filter-options',
  GENERATE_PDF = 'pdf:generate',
  
  GET_COMPANIES = 'db:get-companies',
  SAVE_COMPANY = 'db:save-company',
  DELETE_COMPANY = 'db:delete-company',
  CONNECT_COMPANY = 'db:connect-company',
  
  GET_OPERATORS = 'db:get-operators',
  LOGIN_OPERATOR = 'db:login-operator',
  GET_PURCHASES_DATA = 'db:get-purchases-data',
  GET_INVENTORY_DATA = 'db:get-inventory-data',
  
  CLOSE_APP = 'app:close',
}

