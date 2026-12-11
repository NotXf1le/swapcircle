// Applies drizzle/*.sql in name order and records each one in
// swapcircle_migrations, so running it again only applies new files.
//   npm run db:migrate            local D1 (.wrangler/state)
//   npm run db:migrate -- --remote   the D1 database in the wrangler config
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { projectRoot } from "./sites-env.mjs";

const remote = process.argv.includes("--remote");
const wrangler = path.join(projectRoot, "node_modules/wrangler/bin/wrangler.js");
const target = remote
  ? ["--remote"]
  : ["--local", "--persist-to", ".wrangler/state"];

function d1(args) {
  const output = execFileSync(
    process.execPath,
    [wrangler, "d1", "execute", "DB", "--config", "dist/server/wrangler.json", ...target, "--json", ...args],
    { cwd: projectRoot, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
  );
  return JSON.parse(output);
}

d1(["--command", "CREATE TABLE IF NOT EXISTS swapcircle_migrations (name TEXT PRIMARY KEY NOT NULL, applied_at INTEGER NOT NULL)"]);
const applied = new Set(
  d1(["--command", "SELECT name FROM swapcircle_migrations"]).flatMap((batch) => batch.results || []).map((row) => row.name),
);

const files = readdirSync(path.join(projectRoot, "drizzle")).filter((name) => name.endsWith(".sql")).sort();
const pending = files.filter((name) => !applied.has(name));
for (const name of pending) {
  console.log(`Applying ${name}`);
  d1(["--file", path.join("drizzle", name)]);
  d1(["--command", `INSERT INTO swapcircle_migrations (name, applied_at) VALUES ('${name.replace(/'/g, "''")}', ${Date.now()})`]);
}
console.log(pending.length ? `Applied ${pending.length} migration(s).` : "Database is up to date.");
