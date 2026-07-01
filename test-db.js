import "dotenv/config";
import postgres from "postgres";

console.log("Testing database connection...");
console.log("Database URL:", process.env.DATABASE_URL);

const sql = postgres(process.env.DATABASE_URL);

try {
  const result = await sql`SELECT 1 as test`;
  console.log("Success! Connected to database:", result);
} catch (error) {
  console.error("Error connecting to database:", error);
} finally {
  await sql.end();
}
