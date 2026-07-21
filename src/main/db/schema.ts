import { pgTable, varchar, numeric, timestamp, boolean, integer } from 'drizzle-orm/pg-core'

export const sales = pgTable('sales', {
  saleid: varchar('saleid', { length: 30 }).primaryKey(),
  saledate: timestamp('saledate').notNull(),
  salestate: varchar('salestate', { length: 20 }).notNull(),
  returned: boolean('returned').notNull(),
  stdsubtotal: numeric('stdsubtotal').notNull(),
  stdsaletotal: numeric('stdsaletotal').notNull(),
})

export const saledetails = pgTable('saledetails', {
  saledetailsid: varchar('saledetailsid', { length: 30 }).primaryKey(),
  saleid: varchar('saleid', { length: 30 }).notNull(),
  productcode: varchar('productcode', { length: 30 }).notNull(),
  quantity: numeric('quantity').notNull(),
  stdunitprice: numeric('stdunitprice').notNull(),
  stdlatecostprice: numeric('stdlatecostprice').notNull(),
  stdvat: numeric('stdvat').notNull(),
  returned: boolean('returned').notNull(),
})

export const products = pgTable('products', {
  productcode: varchar('productcode', { length: 30 }).primaryKey(),
  description: varchar('description', { length: 200 }).notNull(),
  departmentid: integer('departmentid').notNull(),
  categoryid: integer('categoryid')
})

export const departments = pgTable('departments', {
  departmentid: integer('departmentid').primaryKey(),
  departmentname: varchar('departmentname', { length: 40 }).notNull()
})

export const categories = pgTable('categories', {
  categoryid: integer('categoryid').primaryKey(),
  category: varchar('category', { length: 50 })
})
