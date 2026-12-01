import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { defaults } from "../shared/settings.js";
test("content backup survives encryption and a clean database restore", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "mehr-restore-"));
  try {
    const env = {
      ...process.env,
      DATA_DIR: path.join(dir, "first"),
      TURSO_DATABASE_URL: "",
      TURSO_AUTH_TOKEN: "",
      VERCEL: "",
      BACKUP_KEY: randomBytes(32).toString("hex"),
    };
    const file = (name) => path.join(dir, name);
    const run = (script, ...args) =>
      execFileSync(process.execPath, ["scripts/" + script + ".js", ...args], {
        env,
      });
    const example = {
      version: 1,
      records: [
        { key: "brand", settings: { ...defaults, name: "Restore test" } },
      ],
    };
    writeFileSync(file("input"), JSON.stringify(example));
    run("operations", "import", file("input"), "--apply");
    run("operations", "export", file("backup"));
    run("backup-crypto", "seal", file("backup"), file("encrypted"));
    run("backup-crypto", "open", file("encrypted"), file("decrypted"));
    env.DATA_DIR = file("second");
    run("operations", "import", file("decrypted"), "--apply");
    run("operations", "export", file("restored"));
    assert.deepEqual(JSON.parse(readFileSync(file("restored"))), example);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test("Vercel preflight refuses missing shared storage", () => {
  const env = {
    ...process.env,
    VERCEL: "1",
    VERCEL_ENV: "production",
    DEPLOY_ENV: "",
    SITE_URL: "https://example.test",
    SESSION_SECRET: "x".repeat(32),
    ADMIN_PASSWORD: "x".repeat(16),
    TURSO_DATABASE_URL: "",
    TURSO_AUTH_TOKEN: "",
  };
  const check = spawnSync(process.execPath, ["scripts/deploy-preflight.js"], {
    env,
    encoding: "utf8",
  });
  assert.equal(check.status, 1);
  assert.match(check.stderr, /shared storage/);
});
