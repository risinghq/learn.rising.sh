// cf names a D1 database by its id, not its name.
import { spawnSync } from "node:child_process";
import config from "../cloudflare.config";

const id = config.worker.env.DB.id;
if (!id) throw new Error("cloudflare.config.ts gives the DB binding no id");

const local = process.argv.includes("--local") ? ["--local"] : [];
const run = spawnSync("cf", ["d1", "migrations", "apply", id, ...local], {
  stdio: "inherit",
});
process.exit(run.status ?? 1);
