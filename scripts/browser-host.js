// Two production instances behind one local HTTPS origin for browser acceptance tests.
import https from "node:https";
import http from "node:http";
import { execFileSync, spawn } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import path from "node:path";
const dir = mkdtempSync(path.resolve(".smoke-data-")),
  host = "127.0.0.1",
  port = 38445,
  origin = "https://" + host + ":" + port;
execFileSync(
  "openssl",
  [
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-nodes",
    "-keyout",
    dir + "/key",
    "-out",
    dir + "/cert",
    "-days",
    "1",
    "-subj",
    "/CN=localhost",
  ],
  { stdio: "ignore" },
);
const workers = [38446, 38447].map((p) =>
  spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", host, "-p", String(p)],
    {
      env: {
        ...process.env,
        VERCEL: "",
        VERCEL_ENV: "",
        DEPLOY_ENV: "staging",
        TURSO_DATABASE_URL: "",
        TURSO_AUTH_TOKEN: "",
        DATA_DIR: dir,
        ADMIN_USERNAME: "admin",
        ADMIN_PASSWORD: "local-acceptance-only",
        SESSION_SECRET: "temporary-test-secret-for-two-local-instances",
        ADMIN_ORIGINS: origin,
        SITE_URL: "",
        ADMIN_TOTP_SECRET: "",
        AUTH_ALERT_URL: "",
        NEXT_TELEMETRY_DISABLED: "1",
      },
      stdio: "ignore",
    },
  ),
);
function stop() {
  workers.forEach((w) => w.kill());
  rmSync(dir, { recursive: true, force: true });
  process.exit();
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
for (const p of [38446, 38447]) {
  let ready = false;
  for (let i = 0; i < 150; i++) {
    try {
      if ((await fetch("http://" + host + ":" + p + "/api/health")).ok) {
        ready = true;
        break;
      }
    } catch {}
    await delay(100);
  }
  if (!ready) {
    workers.forEach((w) => w.kill());
    throw Error("Test instance failed health check");
  }
}
let round = 0;
https
  .createServer(
    { cert: readFileSync(dir + "/cert"), key: readFileSync(dir + "/key") },
    (req, res) => {
      const p = 38446 + (round++ % 2);
      const backend = http.request(
        {
          host,
          port: p,
          path: req.url,
          method: req.method,
          headers: {
            ...req.headers,
            "x-forwarded-proto": "https",
            "x-forwarded-host": req.headers.host,
          },
        },
        (up) => {
          res.writeHead(up.statusCode, {
            ...up.headers,
            "x-test-instance": String(p),
          });
          up.pipe(res);
        },
      );
      backend.on("error", () => {
        res.writeHead(502);
        res.end();
      });
      req.pipe(backend);
    },
  )
  .listen(port, host);
