import fs from 'fs/promises'
import path from 'path'
import { app } from 'electron'
import { CompanyProfile } from '../shared/types'

const STORE_FILE = 'companies.json'

function getStorePath(): string {
  // Use Electron's userData directory
  return path.join(app.getPath('userData'), STORE_FILE)
}

export async function getCompanies(): Promise<CompanyProfile[]> {
  const storePath = getStorePath()
  try {
    const data = await fs.readFile(storePath, 'utf8')
    return JSON.parse(data) as CompanyProfile[]
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      // Return empty array if file does not exist
      return []
    }
    console.error('Failed to read companies store:', error)
    return []
  }
}

export async function saveCompany(profile: CompanyProfile): Promise<CompanyProfile[]> {
  const storePath = getStorePath()
  const companies = await getCompanies()
  
  const existingIndex = companies.findIndex(c => c.id === profile.id)
  if (existingIndex >= 0) {
    companies[existingIndex] = profile
  } else {
    companies.push(profile)
  }

  await fs.writeFile(storePath, JSON.stringify(companies, null, 2), 'utf8')
  return companies
}

export async function deleteCompany(id: string): Promise<CompanyProfile[]> {
  const storePath = getStorePath()
  const companies = await getCompanies()
  
  const filtered = companies.filter(c => c.id !== id)
  await fs.writeFile(storePath, JSON.stringify(filtered, null, 2), 'utf8')
  return filtered
}
