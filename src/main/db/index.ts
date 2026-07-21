import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { CompanyProfile } from '../../shared/types'

let client: postgres.Sql | null = null
let dbInstance: PostgresJsDatabase | null = null

export async function connectToDatabase(profile: CompanyProfile): Promise<boolean> {
  if (client) {
    await client.end()
  }

  const user = profile.overrideDefaults && profile.username ? profile.username : 'postgres'
  const pass = profile.overrideDefaults && profile.password ? profile.password : 'pg554dm1n@Melivo.com001'
  const host = profile.hostname
  const port = profile.port
  const dbName = profile.databaseName

  const connectionString = `postgres://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:${port}/${dbName}`

  try {
    client = postgres(connectionString, { prepare: false, max: 10, idle_timeout: 20 })
    dbInstance = drizzle(client)
    
    // Test connection
    await client`SELECT 1`
    return true
  } catch (error) {
    console.error('Database connection failed:', error)
    client = null
    dbInstance = null
    throw error
  }
}

export function getDb(): PostgresJsDatabase {
  if (!dbInstance) {
    throw new Error('Database is not connected. Please login first.')
  }
  return dbInstance
}
