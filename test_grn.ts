import { Client } from 'pg'
import * as dotenv from 'dotenv'

dotenv.config()

async function test() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  })
  await client.connect()

  const res = await client.query(`
    SELECT gd.productcode, gd.quantity, p.stdpriceex1, p.sellingprice1, gd.stdcostprice, gd.stdunitcostprice
    FROM grndetails gd
    JOIN products p ON gd.productcode = p.productcode
    WHERE gd.grnid = 'GRN02025'
  `)
  console.table(res.rows)
  await client.end()
}
test()
