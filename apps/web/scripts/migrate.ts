// Apply migrations/ to the site's database through the cf CLI. cf names a D1 database by its id,
// so this reads the id from cloudflare.config.ts.
//
//   bun scripts/migrate.ts --local   to the database `vite dev` reads
//   bun scripts/migrate.ts           to the real database
import { spawnSync } from "node:child_process";
import config from "../cloudflare.config";

const id = config.worker.env.DB.id;
if (!id) throw new Error("cloudflare.config.ts gives the DB binding no id");

const local = process.argv.includes("--local") ? ["--local"] : [];
const run = spawnSync("cf", ["d1", "migrations", "apply", id, ...local], {
  stdio: "inherit",
});
process.exit(run.status ?? 1);
