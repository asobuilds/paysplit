import 'dotenv/config';
import { Client } from 'pg';

async function main() {
  console.log("Testing raw connection to Aiven...");
  console.log("URL starts with:", process.env.DATABASE_URL?.substring(0, 30) + "...");

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log("✅ SUCCESS: Connected to the database!");
    const res = await client.query('SELECT NOW()');
    console.log("Database time:", res.rows[0].now);
  } catch (err: any) {
    console.error("❌ FAILED TO CONNECT:");
    console.error(err.message);
  } finally {
    await client.end();
  }
}
main();
