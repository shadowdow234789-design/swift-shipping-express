import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "../lib/env";
import * as schema from "../../db/schema";
import * as relations from "../../db/relations";

const fullSchema = { ...schema, ...relations };

let instance: ReturnType<typeof drizzle<typeof fullSchema>>;
let sql: ReturnType<typeof postgres>;

export function getDb() {
  if (!instance) {
    sql = postgres(env.databaseUrl);
    instance = drizzle(sql, { schema: fullSchema });
  }
  return instance;
}

export function closeDb() {
  if (sql) {
    sql.end();
  }
}
