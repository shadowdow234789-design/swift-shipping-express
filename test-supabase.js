import "dotenv/config";
import postgres from "postgres";

const dbUrl = process.env.DATABASE_URL;
console.log("Testing Supabase connection with URL:", dbUrl);

try {
  const sql = postgres(dbUrl);
  const result = await sql`SELECT 1 as test`;
  console.log("✅ Success! Connected to Supabase! Result:", result);
  
  // Try to list tables
  const tables = await sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
  `;
  console.log("\n📊 Tables in public schema:", tables.map(t => t.table_name));
  
  await sql.end();
} catch (error) {
  console.error("\n❌ Error connecting to Supabase:", error.message);
  console.error("\n💡 Make sure:");
  console.error("1. Your Supabase project is fully provisioned");
  console.error("2. Your .env file has the correct DATABASE_URL");
  console.error("3. Special characters in your password are URL-encoded (replace # with %23)");
  console.error("4. Your IP address is allowed in Supabase's Network Restrictions");
}
