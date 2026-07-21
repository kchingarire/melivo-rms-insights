import { contextBridge, ipcRenderer } from 'electron'
import { IpcChannels, SalesKPIData, SalesChartsData, DashboardFilters, FilterOptions, CompanyProfile, Operator, PurchasesData, InventoryData, SalesPeriodData } from '../shared/types'

const api = {
  getSalesKPIs: (filters?: DashboardFilters): Promise<SalesKPIData> => {
    return ipcRenderer.invoke(IpcChannels.GET_SALES_KPIS, filters)
  },
  getSalesCharts: (filters?: DashboardFilters): Promise<SalesChartsData> => {
    return ipcRenderer.invoke(IpcChannels.GET_SALES_CHARTS, filters)
  },
  getFilterOptions: (): Promise<FilterOptions> => {
    return ipcRenderer.invoke(IpcChannels.GET_FILTER_OPTIONS)
  },
  generatePdf: (): Promise<{ success: boolean; filePath?: string; error?: string }> => {
    return ipcRenderer.invoke(IpcChannels.GENERATE_PDF)
  },
  
  getCompanies: (): Promise<CompanyProfile[]> => {
    return ipcRenderer.invoke(IpcChannels.GET_COMPANIES)
  },
  saveCompany: (profile: CompanyProfile): Promise<CompanyProfile[]> => {
    return ipcRenderer.invoke(IpcChannels.SAVE_COMPANY, profile)
  },
  deleteCompany: (id: string): Promise<CompanyProfile[]> => {
    return ipcRenderer.invoke(IpcChannels.DELETE_COMPANY, id)
  },
  connectCompany: (id: string): Promise<{ success: boolean; error?: string }> => {
    return ipcRenderer.invoke(IpcChannels.CONNECT_COMPANY, id)
  },
  
  getOperators: (): Promise<Operator[]> => {
    return ipcRenderer.invoke(IpcChannels.GET_OPERATORS)
  },
  loginOperator: (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    return ipcRenderer.invoke(IpcChannels.LOGIN_OPERATOR, username, password)
  },
  
  getPurchasesData: (filters?: DashboardFilters): Promise<PurchasesData> => {
    return ipcRenderer.invoke(IpcChannels.GET_PURCHASES_DATA, filters)
  },
  getInventoryData: (filters?: DashboardFilters): Promise<InventoryData> => {
    return ipcRenderer.invoke(IpcChannels.GET_INVENTORY_DATA, filters)
  },
  
  getSalesPeriodData: (filters?: DashboardFilters): Promise<SalesPeriodData> => {
    return ipcRenderer.invoke('get-sales-period-data', filters)
  },

  closeApp: (): Promise<void> => {
    return ipcRenderer.invoke(IpcChannels.CLOSE_APP)
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.api = api
}
