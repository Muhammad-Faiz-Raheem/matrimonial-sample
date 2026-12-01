import { mkdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient as remoteClient } from "@libsql/client/web";
let ready;
const schema = [
  "CREATE TABLE IF NOT EXISTS schema_versions(version INTEGER PRIMARY KEY, applied INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS records(key TEXT PRIMARY KEY, revision TEXT NOT NULL, payload TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS admin_sessions(token_key TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS session_expiry ON admin_sessions(expires)",
  "CREATE TABLE IF NOT EXISTS login_limits(bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, until_ms INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS record_history(id INTEGER PRIMARY KEY, key TEXT NOT NULL, revision TEXT NOT NULL, payload TEXT NOT NULL, changed INTEGER NOT NULL)",
  "CREATE TRIGGER IF NOT EXISTS record_versions AFTER UPDATE ON records BEGIN INSERT INTO record_history(key,revision,payload,changed) VALUES(OLD.key, OLD.revision, OLD.payload, unixepoch()); END",
  "CREATE TABLE IF NOT EXISTS auth_events(id INTEGER PRIMARY KEY, event TEXT NOT NULL, occurred INTEGER NOT NULL)",
  "INSERT OR IGNORE INTO schema_versions VALUES(1,unixepoch())",
];
async function connect() {
  let client;
  if (process.env.TURSO_DATABASE_URL) {
    const url = new URL(process.env.TURSO_DATABASE_URL);
    if (
      !["https:", "libsql:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      !process.env.TURSO_AUTH_TOKEN
    )
      throw Error("Invalid shared storage configuration");
    client = remoteClient({
      url: url.href.replace(/^libsql:/, "https:"),
      authToken: process.env.TURSO_AUTH_TOKEN,
      fetch: (req, init) =>
        fetch(req, {
          ...init,
          cache: "no-store",
          signal: AbortSignal.timeout(7000),
        }),
    });
  } else {
    if (
      process.env.VERCEL ||
      (!process.env.DATA_DIR &&
        (process.env.NODE_ENV === "production" ||
          ["production", "staging"].includes(process.env.DEPLOY_ENV)))
    )
      throw Error(
        "Configure shared storage or an explicit persistent DATA_DIR",
      );
    const dir = path.resolve(process.env.DATA_DIR || "data");
    await mkdir(dir, { recursive: true });
    const { createClient } = await import("@libsql/client");
    client = createClient({
      url: pathToFileURL(path.join(dir, "mehr.sqlite")).href,
    });
    await client.execute("PRAGMA busy_timeout=5000");
  }
  try {
    await client.batch(schema, "write");
    return client;
  } catch (e) {
    client.close();
    throw e;
  }
}
export function database() {
  return (ready ??= connect().catch((e) => {
    ready = null;
    throw e;
  }));
}
export async function sql(sql, args = []) {
  return (await database()).execute({ sql, args });
}
