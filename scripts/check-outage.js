// Exercise the built server without a configured database, bypassing deployment
// preflight to simulate a cold worker whose storage credentials are unavailable.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
const port = Number(process.env.OUTAGE_TEST_PORT || 3483),
  base = "http://127.0.0.1:" + port;
const worker = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    String(port),
  ],
  {
    env: {
      ...process.env,
      VERCEL: "1",
      VERCEL_ENV: "preview",
      TURSO_DATABASE_URL: "",
      TURSO_AUTH_TOKEN: "",
      SITE_URL: "",
      DATA_DIR: "",
      ADMIN_PASSWORD: "offline-test-password-only",
      SESSION_SECRET: "temporary-outage-test-only-secret",
      NEXT_TELEMETRY_DISABLED: "1",
    },
    stdio: "ignore",
  },
);
const ended = once(worker, "exit");
try {
  let ready;
  for (let i = 0; i < 100; i++) {
    if (worker.exitCode !== null)
      throw Error("Outage test server did not start.");
    try {
      ready = await fetch(base + "/api/health");
      break;
    } catch {
      await delay(100);
    }
  }
  assert.equal(ready?.status, 503);
  assert.ok((await ready.json()).reference);
  for (const route of ["/", "/admin/login"])
    assert.equal((await fetch(base + route)).status, 200);
  const admin = await fetch(base + "/api/admin/settings", {
    headers: { cookie: "mehr_admin_session=" + "0".repeat(64) },
  });
  assert.equal(admin.status, 503);
  assert.doesNotMatch(
    await (await fetch(base + "/sitemap.xml")).text(),
    /<loc>/,
  );
  console.log(
    "Cold database outage: health 503, public and login pages available, admin fails closed, preview sitemap empty.",
  );
} finally {
  worker.kill();
  await ended;
}
