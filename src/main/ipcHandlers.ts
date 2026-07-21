import { ipcMain, dialog, BrowserWindow, app } from 'electron'
import fs from 'fs/promises'
import { IpcChannels, CompanyProfile } from '../shared/types'
import { getSalesKPIs, getSalesCharts, getFilterOptions, getOperators, verifyLogin, getSalesPeriodData } from './db/queries'
import { getPurchasesData, getInventoryData } from './db/analytics_queries'
import { connectToDatabase } from './db/index'
import { getCompanies, saveCompany, deleteCompany } from './store'

export function setupIpcHandlers() {
  ipcMain.handle(IpcChannels.CLOSE_APP, () => {
    app.quit()
  })

  ipcMain.handle('get-sales-period-data', async (_, filters) => {
    try {
      return await getSalesPeriodData(filters)
    } catch (error: any) {
      console.error('Failed to get sales period data:', error)
      throw new Error('Failed to load sales period data.')
    }
  })

  ipcMain.handle(IpcChannels.GET_COMPANIES, async () => {
    return await getCompanies()
  })

  ipcMain.handle(IpcChannels.SAVE_COMPANY, async (_, profile: CompanyProfile) => {
    return await saveCompany(profile)
  })

  ipcMain.handle(IpcChannels.DELETE_COMPANY, async (_, id: string) => {
    return await deleteCompany(id)
  })

  ipcMain.handle(IpcChannels.CONNECT_COMPANY, async (_, id: string) => {
    try {
      const companies = await getCompanies()
      const profile = companies.find(c => c.id === id)
      if (!profile) throw new Error('Company profile not found')
      
      await connectToDatabase(profile)
      return { success: true }
    } catch (error: any) {
      console.error(error)
      return { success: false, error: error.message || 'Connection failed' }
    }
  })

  ipcMain.handle(IpcChannels.GET_OPERATORS, async () => {
    try {
      return await getOperators()
    } catch (error: any) {
      console.error('Failed to get operators:', error)
      throw new Error('Failed to load operators.')
    }
  })

  ipcMain.handle(IpcChannels.LOGIN_OPERATOR, async (_, username, password) => {
    try {
      const isValid = await verifyLogin(username, password)
      return { success: isValid, error: isValid ? undefined : 'Invalid password' }
    } catch (error: any) {
      console.error('Login failed:', error)
      return { success: false, error: error.message || 'Login error' }
    }
  })

  ipcMain.handle(IpcChannels.GET_PURCHASES_DATA, async (_, filters) => {
    try {
      return await getPurchasesData(filters)
    } catch (error) {
      console.error('Purchases Query Error:', error)
      throw new Error('Failed to load purchases data.')
    }
  })

  ipcMain.handle(IpcChannels.GET_INVENTORY_DATA, async (_, filters) => {
    try {
      return await getInventoryData(filters)
    } catch (error) {
      console.error('Inventory Query Error:', error)
      throw new Error('Failed to load inventory data.')
    }
  })

  ipcMain.handle(IpcChannels.GET_SALES_KPIS, async (_, filters) => {
    try {
      return await getSalesKPIs(filters)
    } catch (error) {
      console.error('Database Query Error (KPIs):', error)
      throw new Error('Failed to load dashboard KPIs. Check database connection.')
    }
  })

  ipcMain.handle(IpcChannels.GET_SALES_CHARTS, async (_, filters) => {
    try {
      return await getSalesCharts(filters)
    } catch (error) {
      console.error('Database Query Error (Charts):', error)
      throw new Error('Failed to load dashboard charts.')
    }
  })

  ipcMain.handle(IpcChannels.GET_FILTER_OPTIONS, async () => {
    try {
      const options = await getFilterOptions()
      return options
    } catch (error) {
      console.error('Failed to get filter options:', error)
      throw new Error('Failed to load filter options.')
    }
  })

  ipcMain.handle(IpcChannels.GENERATE_PDF, async (event) => {
    try {
      const win = BrowserWindow.fromWebContents(event.sender)
      if (!win) throw new Error('No browser window found')

      // Generate PDF buffer from web contents
      const pdfBuffer = await event.sender.printToPDF({
        printBackground: true,
        landscape: true,
        pageSize: 'A4',
        margins: {
          marginType: 'printableArea'
        }
      })

      // Prompt user for save location
      const { canceled, filePath } = await dialog.showSaveDialog(win, {
        title: 'Save Dashboard Report',
        defaultPath: 'Sales_Dashboard_Report.pdf',
        filters: [{ name: 'PDF Documents', extensions: ['pdf'] }]
      })

      if (canceled || !filePath) {
        return { success: false, filePath: '' }
      }

      // Write the file
      await fs.writeFile(filePath, pdfBuffer)
      return { success: true, filePath }
    } catch (error) {
      console.error('Failed to generate PDF:', error)
      throw new Error('Failed to generate PDF')
    }
  })
}
