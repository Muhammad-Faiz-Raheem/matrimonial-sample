import assert from "node:assert/strict";
import { pages } from "../shared/pages.js";
const base = new URL(process.argv[2]);
if (base.protocol !== "https:")
  throw Error("Supply the HTTPS deployment origin.");
const launch = process.argv.includes("--launch");
for (const route of [
  "/api/health",
  ...Object.values(pages).map((p) => p.path),
  "/api/settings",
  "/robots.txt",
  "/sitemap.xml",
  "/admin/login",
  "/admin",
  "/api/admin/settings",
]) {
  const r = await fetch(new URL(route, base), {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
  console.log(route, r.status);
  if (route === "/admin") {
    assert.ok([303, 307].includes(r.status));
    assert.equal(
      new URL(r.headers.get("location"), base).pathname,
      "/admin/login",
    );
    continue;
  }
  assert.equal(r.status, route === "/api/admin/settings" ? 401 : 200);
  if (route === "/api/health") assert.equal((await r.json()).ready, true);
  if (launch && route === "/api/settings") {
    const s = await r.json();
    assert.ok(
      s.whatsapp || s.email,
      "Set a working enquiry destination in /admin",
    );
  }
  if (launch && route === "/sitemap.xml") {
    const xml = await r.text();
    for (const page of Object.values(pages))
      assert.ok(
        xml.includes("<loc>" + new URL(page.path, base).href + "</loc>"),
        "Missing canonical sitemap entry for " + page.path,
      );
  }
}
