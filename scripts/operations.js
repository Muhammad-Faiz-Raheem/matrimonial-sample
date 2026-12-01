import { readFile, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { database, sql } from "../lib/database.js";
import { canonical, httpsOrigin } from "../lib/config.js";
import { defaults, validate } from "../shared/settings.js";
import { pages, initialContent, validContent } from "../shared/pages.js";
const [command, file] = process.argv.slice(2);
async function main() {
  if (command === "preflight") {
    if (process.versions.node.split(".")[0] !== "24")
      throw Error("Use Node 24.x");
    if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 16)
      throw Error("Set a unique ADMIN_PASSWORD of at least 16 characters");
    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)
      throw Error("Set SESSION_SECRET to at least 32 random characters");
    if (process.env.SITE_URL && !httpsOrigin(process.env.SITE_URL))
      throw Error("Invalid SITE_URL; use a bare HTTPS origin");
    if (
      (process.env.VERCEL_ENV === "production" ||
        process.env.DEPLOY_ENV === "production") &&
      !canonical()
    )
      throw Error("The production deployment needs SITE_URL");
    if (
      (process.env.ADMIN_ORIGINS || "")
        .split(",")
        .some((v) => v.trim() && !httpsOrigin(v.trim()))
    )
      throw Error("Invalid origin in ADMIN_ORIGINS");
    await sql("SELECT version FROM schema_versions WHERE version=1");
    console.log("Runtime, authentication configuration and database ready.");
    return;
  }
  if (command === "migrate") {
    await database();
    console.log("Database is initialized at schema version 1.");
    return;
  }
  if (command === "cleanup") {
    const now = Date.now();
    await (
      await database()
    ).batch(
      [
        { sql: "DELETE FROM admin_sessions WHERE expires<=?", args: [now] },
        { sql: "DELETE FROM login_limits WHERE until_ms<=?", args: [now] },
        {
          sql: "DELETE FROM auth_events WHERE occurred<?",
          args: [now - 30 * 86400000],
        },
        {
          sql: "DELETE FROM record_history WHERE changed<?",
          args: [Math.floor(now / 1000) - 90 * 86400],
        },
      ],
      "write",
    );
    return;
  }
  if (command === "export" && file) {
    const { rows } = await sql(
      "SELECT key,revision,payload FROM records ORDER BY key",
    );
    await writeFile(
      file,
      JSON.stringify(
        {
          version: 1,
          records: rows.map((r) => ({
            key: r.key,
            settings: {
              ...(r.key === "brand"
                ? defaults
                : initialContent(r.key.slice(5))),
              ...JSON.parse(r.payload),
            },
          })),
        },
        null,
        2,
      ),
      { flag: "wx", mode: 0o600 },
    );
    console.log("Content snapshot exported.");
    return;
  }
  if (command === "import" && file) {
    const data = JSON.parse(await readFile(file, "utf8"));
    if (data.version !== 1 || !Array.isArray(data.records))
      throw Error("Unsupported snapshot");
    const seen = new Set(),
      statements = data.records.map(({ key, settings }) => {
        if (typeof key !== "string" || seen.has(key))
          throw Error("Invalid or duplicate key");
        seen.add(key);
        const page = key.startsWith("page:") ? key.slice(5) : null;
        const s =
          key === "brand"
            ? { ...defaults, ...settings }
            : page && Object.hasOwn(pages, page)
              ? { ...initialContent(page), ...settings }
              : null;
        if (!s || !(key === "brand" ? validate(s) : validContent(s)))
          throw Error("Invalid content record");
        return {
          sql: "INSERT INTO records VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET revision=excluded.revision,payload=excluded.payload",
          args: [key, randomUUID(), JSON.stringify(s)],
        };
      });
    if (!process.argv.includes("--apply")) {
      console.log(
        "Valid snapshot. To merge it into this database add --apply.",
      );
      return;
    }
    if (statements.length) await (await database()).batch(statements, "write");
    console.log("Import complete.");
    return;
  }
  throw Error(
    "Use preflight, migrate, cleanup, export FILE, or import FILE [--apply]",
  );
}
main().catch((e) => {
  console.error(
    "Operation failed:",
    e.code || e.message?.replace(/(?:libsql|https?):\/\/\S+/g, "[database]"),
  );
  process.exitCode = 1;
});
