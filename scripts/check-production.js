import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import path from "node:path";
import { pages } from "../shared/pages.js";
const temp = mkdtempSync(path.resolve(".smoke-data-"));
const port = process.env.SMOKE_PORT || 3482,
  base = "http://127.0.0.1:" + port;
const password = randomBytes(20).toString("hex"),
  site = "https://mehr-test.example";
let auth;
const server = spawn(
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
      TURSO_DATABASE_URL: "",
      TURSO_AUTH_TOKEN: "",
      VERCEL: "",
      VERCEL_ENV: "",
      DEPLOY_ENV: "",
      ADMIN_TOTP_SECRET: "",
      AUTH_ALERT_URL: "",
      ADMIN_USERNAME: "admin",
      SESSION_SECRET: randomBytes(32).toString("hex"),
      SITE_URL: site,
      DATA_DIR: temp,
      ADMIN_PASSWORD: password,
      NEXT_TELEMETRY_DISABLED: "1",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
let log = "";
server.stdout.on("data", (s) => (log += s));
server.stderr.on("data", (s) => (log += s));
async function get(url, opts) {
  return fetch(base + url, opts);
}
try {
  let ready = false;
  for (let i = 0; i < 120; i++) {
    try {
      if ((await get("/api/settings")).ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  assert.ok(ready, log);
  const titles = new Set();
  for (const p of Object.values(pages)) {
    const r = await get(p.path);
    assert.equal(r.status, 200, p.path);
    const html = await r.text(),
      noScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    assert.ok(
      noScripts.includes("<h1>" + p.heading + "</h1>"),
      p.path + " server HTML",
    );
    const canon = noScripts.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(new URL(canon).href, new URL(site + p.path).href);
    assert.ok(noScripts.includes('name="description"'));
    assert.ok(noScripts.includes('property="og:image"'));
    titles.add(noScripts.match(/<title>(.*?)<\/title>/)[1]);
    const schema = JSON.parse(
      html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1],
    );
    assert.ok(schema["@graph"].some((x) => x["@type"] === "Organization"));
  }
  assert.equal(titles.size, 7);
  const sitemap = await (await get("/sitemap.xml")).text();
  assert.equal((sitemap.match(/<loc>/g) || []).length, 7);
  assert.ok(!sitemap.includes("/admin"));
  assert.ok(
    (await (await get("/robots.txt")).text()).includes(site + "/sitemap.xml"),
  );
  for (const route of ["/services.html", "/contact.html", "/index.html"])
    assert.equal((await get(route, { redirect: "manual" })).status, 308);
  assert.equal((await get("/no-such-service")).status, 404);
  const protectedPage = await get("/admin/seo", { redirect: "manual" });
  assert.equal(protectedPage.status, 307);
  const loginUrl = new URL(protectedPage.headers.get("location"), base);
  assert.equal(loginUrl.pathname, "/admin/login");
  assert.equal(loginUrl.searchParams.get("next"), "/admin/seo");
  assert.match(await (await get("/admin/login")).text(), /type="password"/);
  const unauthorized = await get("/api/admin/content/personal");
  assert.equal(unauthorized.status, 401);
  assert.equal(unauthorized.headers.has("www-authenticate"), false);
  const submit = (pass, origin = site) =>
    get("/api/auth/login", {
      method: "POST",
      headers: { origin },
      redirect: "manual",
      body: new URLSearchParams({
        username: "admin",
        password: pass,
        next: "/admin/seo",
      }),
    });
  assert.equal((await submit(password, "https://other.example")).status, 403);
  assert.match(
    (await submit("wrong")).headers.get("location"),
    /error=credentials/,
  );
  const signed = await submit(password);
  assert.equal(signed.status, 303);
  assert.equal(signed.headers.get("location"), "/admin/seo");
  const cookie = signed.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  auth = { cookie: cookie.split(";")[0] };
  assert.equal((await get("/admin/seo", { headers: auth })).status, 200);
  const brandApi = "/api/admin/settings";
  const brand = await (await get(brandApi, { headers: auth })).json();
  const saveBrand = await get(brandApi, {
    method: "PUT",
    headers: {
      ...auth,
      origin: site,
      "content-type": "application/json",
      "if-match": brand.revision,
    },
    body: JSON.stringify({ ...brand.settings, textColor: "#f2debb" }),
  });
  assert.equal(saveBrand.status, 200);
  assert.equal(
    (await (await get("/api/settings")).json()).textColor,
    "#f2debb",
  );
  assert.ok((await (await get("/")).text()).includes("--wa-text:#f2debb"));
  const api = "/api/admin/content/personal";
  const { settings, revision } = await (
    await get(api, { headers: auth })
  ).json();
  const config = {
    method: "PUT",
    headers: {
      ...auth,
      origin: site,
      "content-type": "application/json",
      "if-match": revision,
    },
    body: JSON.stringify({
      ...settings,
      keywords: "Overseas families, overseas families",
      title: "Updated search title",
      heading: "Updated visible heading",
      body: "A unique updated paragraph.",
    }),
  };
  assert.equal((await get(api, config)).status, 200);
  assert.equal((await get(api, config)).status, 409);
  const updated = await (await get(pages.personal.path)).text();
  assert.ok(updated.includes("<title>Updated search title |"));
  assert.ok(updated.includes("<h1>Updated visible heading</h1>"));
  assert.ok(updated.includes("<p>A unique updated paragraph.</p>"));
  const schema = JSON.parse(
    updated.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1],
  );
  assert.deepEqual(
    schema["@graph"].find((node) => node["@type"] === "WebPage").keywords,
    ["Overseas families"],
  );
  const otherApi = "/api/admin/content/overseas";
  const other = await (await get(otherApi, { headers: auth })).json();
  const otherConfig = {
    ...config,
    headers: { ...config.headers, "if-match": other.revision },
    body: JSON.stringify({ ...other.settings, keywords: "overseas families" }),
  };
  assert.equal((await get(otherApi, otherConfig)).status, 200);
  const linked = await (await get(pages.personal.path)).text();
  const related = linked.match(
    /<nav[^>]*aria-label="Related reading"[^>]*>(.*?)<\/nav>/s,
  )?.[1];
  assert.ok(related?.includes('href="' + pages.overseas.path + '"'));
  const signedOut = await get("/api/auth/logout", {
    method: "POST",
    headers: { ...auth, origin: site },
    redirect: "manual",
  });
  assert.equal(signedOut.status, 303);
  assert.equal(
    (await get("/api/admin/settings", { headers: auth })).status,
    401,
  );
  console.log(
    "Passed: seven server-rendered pages, SEO tags, schema, redirects, 404, sitemap, robots, authenticated SEO updates and stale-write protection.",
  );
} catch (e) {
  console.error(log);
  throw e;
} finally {
  if (server.exitCode === null) {
    const ended = once(server, "exit");
    server.kill();
    await ended;
  }
  rmSync(temp, { recursive: true, force: true });
}
