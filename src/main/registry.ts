import { exec } from 'child_process'
import { promisify } from 'util'
import { getCompanies, saveCompany } from './store'
import { randomUUID } from 'crypto'

const execAsync = promisify(exec)

export async function syncRegistrySettings(): Promise<void> {
  if (process.platform !== 'win32') {
    return
  }

  try {
    console.log('Checking Windows Registry for legacy POSAdmin settings...')
    const rootRegPath = 'HKCU\\Software\\Elenoc Systems\\POSAdmin'
    
    // Get NumofCompanies
    let numCompanies = 0
    try {
      const { stdout } = await execAsync(`reg query "${rootRegPath}" /v NumofCompanies`)
      // Typical output:
      // HKEY_CURRENT_USER\Software\Elenoc Systems\POSAdmin
      //    NumofCompanies    REG_DWORD    0x2
      const match = stdout.match(/NumofCompanies\s+REG_DWORD\s+0x([0-9a-fA-F]+)/)
      if (match && match[1]) {
        numCompanies = parseInt(match[1], 16)
      } else {
        // Handle decimal output just in case
        const decMatch = stdout.match(/NumofCompanies\s+REG_DWORD\s+(\d+)/)
        if (decMatch && decMatch[1]) {
          numCompanies = parseInt(decMatch[1], 10)
        }
      }
    } catch (error) {
      console.log('No legacy POSAdmin settings found or could not read NumofCompanies.')
      return
    }

    if (numCompanies <= 0) {
      console.log('No companies defined in legacy POSAdmin settings.')
      return
    }

    const existingCompanies = await getCompanies()

    for (let i = 1; i <= numCompanies; i++) {
      const companyRegPath = `${rootRegPath}\\Company${i}`
      try {
        const { stdout } = await execAsync(`reg query "${companyRegPath}"`)
        
        const getValue = (key: string): string => {
          // Look for REG_SZ value
          const regex = new RegExp(`${key}\\s+REG_SZ\\s+(.*)`, 'i')
          const match = stdout.match(regex)
          return match && match[1] ? match[1].trim() : ''
        }

        const dbName = getValue('dbName')
        const dbHost = getValue('dbHost')
        const dbPort = getValue('dbPort') || '5432'
        const dbUser = getValue('dbUser') || 'postgres'
        const dbPass = 'pg554dm1n@Melivo.com001'

        if (!dbName || !dbHost) {
          continue
        }

        // Check if we already have this company in our electron store
        const exists = existingCompanies.some(
          (c) => c.databaseName === dbName && c.hostname === dbHost
        )

        if (!exists) {
          console.log(`Migrating legacy settings for database: ${dbName}`)
          await saveCompany({
            id: randomUUID(),
            companyName: `Legacy Company ${i} (${dbName})`,
            databaseName: dbName,
            hostname: dbHost,
            port: dbPort,
            overrideDefaults: true,
            username: dbUser,
            password: dbPass
          })
          // Push to local array so we don't accidentally add duplicates if logic repeats
          existingCompanies.push({
            id: 'temp',
            companyName: 'temp',
            databaseName: dbName,
            hostname: dbHost,
            port: dbPort,
            overrideDefaults: true
          })
        }
      } catch (error) {
        console.error(`Failed to read registry path ${companyRegPath}:`, error)
      }
    }

    console.log('Finished synchronizing legacy Windows registry settings.')
  } catch (error) {
    console.error('Error synchronizing registry settings:', error)
  }
}
