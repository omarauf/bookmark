import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "@/config/env";
import * as schema from "./schemas";

export const db = drizzle({
  connection: env.DATABASE_URL,
  schema,
  casing: "snake_case",
  logger: false,
});

/** Transaction handle, for helpers that run inside a caller's transaction. */
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
