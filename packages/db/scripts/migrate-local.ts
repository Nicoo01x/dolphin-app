#!/usr/bin/env bun
/**
 * Applies `packages/db/drizzle` through the local Neon proxy. drizzle-kit
 * needs a `pg` driver for a plain localhost URL, and this install has none, so
 * it falls back to a TLS WebSocket that nothing serves. The drizzle-orm
 * migrator writes the same `drizzle.__drizzle_migrations` journal.
 */
import { join } from "node:path";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { dbWs } from "../src/client";

await migrate(dbWs, {
	migrationsFolder: join(import.meta.dir, "..", "drizzle"),
});
console.log("[migrate-local] migrations applied");
process.exit(0);
