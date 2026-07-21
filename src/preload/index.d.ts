import { SalesKPIData, SalesChartsData, DashboardFilters, FilterOptions, CompanyProfile, Operator, PurchasesData, InventoryData } from '../shared/types'

declare global {
  interface Window {
    api: {
      getSalesKPIs: (filters?: DashboardFilters) => Promise<SalesKPIData>;
      getSalesCharts: (filters?: DashboardFilters) => Promise<SalesChartsData>;
      getFilterOptions: () => Promise<FilterOptions>;
      generatePdf: () => Promise<{ success: boolean; filePath?: string; error?: string }>;
      
      getCompanies: () => Promise<CompanyProfile[]>;
      saveCompany: (profile: CompanyProfile) => Promise<CompanyProfile[]>;
      deleteCompany: (id: string) => Promise<CompanyProfile[]>;
      connectCompany: (id: string) => Promise<{ success: boolean; error?: string }>;
      
      getOperators: () => Promise<Operator[]>;
      loginOperator: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
      
      getPurchasesData: (filters?: DashboardFilters) => Promise<PurchasesData>;
      getInventoryData: (filters?: DashboardFilters) => Promise<InventoryData>;
      
      closeApp: () => Promise<void>;
    }
  }
}
