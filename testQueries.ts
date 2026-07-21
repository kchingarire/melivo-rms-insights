import { connectToDatabase } from './src/main/db/index';
import { getDashboardData } from './src/main/db/queries';
import { getPurchasesData, getInventoryData } from './src/main/db/analytics_queries';

async function run() {
  console.log('Connecting to nya_warrenpk...');
  await connectToDatabase({
    id: 'test',
    name: 'test',
    hostname: 'localhost',
    port: 5432,
    databaseName: 'nya_warrenpk',
    overrideDefaults: false
  });

  console.log('Connected. Running getDashboardData (Sales)...');
  const startSales = Date.now();
  const salesData = await getDashboardData();
  const endSales = Date.now();
  console.log(`getDashboardData finished in ${endSales - startSales}ms`);

  console.log('Running getPurchasesData...');
  const startPurchases = Date.now();
  const purchasesData = await getPurchasesData();
  const endPurchases = Date.now();
  console.log(`getPurchasesData finished in ${endPurchases - startPurchases}ms`);

  console.log('Running getInventoryData...');
  const startInv = Date.now();
  const invData = await getInventoryData();
  const endInv = Date.now();
  console.log(`getInventoryData finished in ${endInv - startInv}ms`);
  
  console.log('Test complete. Exiting...');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
