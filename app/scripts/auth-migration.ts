// Print the SQL that takes a database at the current migrations/ to the schema Better Auth needs
// for src/server/auth-schema.ts. Run it after changing the auth plugins, and save a non-empty
// result as the next migration:
//
//   node scripts/auth-migration.ts > migrations/NNNN_name.sql
//
// D1 is reachable only from a Worker, so the diff runs against an in-memory SQLite built from the
// migrations instead.
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { getMigrations } from "better-auth/db/migration";
import { plugins } from "../src/server/auth-schema.ts";

const MIGRATIONS = new URL("../migrations/", import.meta.url);

const database = new DatabaseSync(":memory:");
for (const name of readdirSync(MIGRATIONS).toSorted()) {
  if (name.endsWith(".sql"))
    database.exec(readFileSync(new URL(name, MIGRATIONS), "utf8"));
}
const { compileMigrations } = await getMigrations({ database, plugins });
process.stdout.write(await compileMigrations());
