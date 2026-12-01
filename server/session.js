import { TOTP } from "otpauth";
import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { sql, database } from "../lib/database.js";
import { trustedOrigin, failure } from "../lib/config.js";
const cookieName = "mehr_admin_session";
const ttl = 8 * 60 * 60;
const digest = (value) => createHash("sha256").update(value).digest();
function tokenKey(token, password) {
  return createHmac("sha256", process.env.SESSION_SECRET || password)
    .update(password)
    .update("\0")
    .update(token)
    .digest("hex");
}
function tokenFrom(req) {
  const value = req.headers.get("cookie") || "";
  return value.match(/(?:^|;\s*)mehr_admin_session=([a-f0-9]{64})(?:;|$)/)?.[1];
}
export async function authorize(req, password = process.env.ADMIN_PASSWORD) {
  if (
    !password ||
    ((process.env.VERCEL || process.env.TURSO_DATABASE_URL) &&
      !process.env.SESSION_SECRET)
  )
    return Response.json(
      { error: "Administrator credentials are not configured." },
      { status: 503 },
    );
  const token = tokenFrom(req);
  try {
    if (
      token &&
      (
        await sql(
          "SELECT 1 FROM admin_sessions WHERE token_key=? AND expires>?",
          [tokenKey(token, password), Date.now()],
        )
      ).rows.length
    )
      return null;
  } catch (e) {
    return failure("session_read", e);
  }
  return Response.json(
    { error: "Sign in again to continue." },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );
}
function cookie(req, token, age) {
  return (
    cookieName +
    "=" +
    token +
    "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
    age +
    (trustedOrigin(req)?.startsWith("https:") ? "; Secure" : "")
  );
}
function redirect(path, extra = {}) {
  return new Response(null, {
    status: 303,
    headers: { Location: path, "Cache-Control": "no-store", ...extra },
  });
}
function validPost(req) {
  return !!trustedOrigin(req);
}
async function signIn(req) {
  if (!validPost(req)) return new Response("Invalid origin", { status: 403 });
  const password = process.env.ADMIN_PASSWORD;
  if (
    !password ||
    ((process.env.VERCEL || process.env.TURSO_DATABASE_URL) &&
      !process.env.SESSION_SECRET)
  )
    return new Response("Administrator access is not configured.", {
      status: 503,
    });
  if (
    req.headers.get("content-type")?.split(";")[0] !==
    "application/x-www-form-urlencoded"
  )
    return new Response("Form required", { status: 415 });
  if (!req.body) return new Response("Form required", { status: 400 });
  const reader = req.body.getReader(),
    chunks = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 8192) {
      await reader.cancel();
      return new Response("Form too large", { status: 413 });
    }
    chunks.push(value);
  }
  const form = new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
  const dest = ["/admin/seo", "/admin/history"].includes(form.get("next"))
    ? form.get("next")
    : "/admin";
  const fail = (reason) =>
    redirect(
      "/admin/login?next=" + encodeURIComponent(dest) + "&error=" + reason,
    );
  const now = Date.now(),
    conn = await database();
  // Only use an address header supplied or overwritten by the deployment's trusted ingress.
  const ip = process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for")
    : process.env.TRUST_PROXY_IP_HEADER
      ? req.headers.get(process.env.TRUST_PROXY_IP_HEADER)
      : null;
  const bucket = tokenKey(
    "limit:" + (ip || "local").split(",")[0].trim(),
    password,
  );
  const attempt = await sql(
    "INSERT INTO login_limits VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN until_ms<=? THEN 1 ELSE attempts+1 END, until_ms=CASE WHEN until_ms<=? THEN excluded.until_ms ELSE until_ms END RETURNING attempts",
    [bucket, now + 300000, now, now],
  );
  if (attempt.rows[0].attempts > 10) return fail("limit");
  const valid =
    timingSafeEqual(digest(form.get("password") || ""), digest(password)) &&
    form.get("username") === (process.env.ADMIN_USERNAME || "admin");
  const otp = process.env.ADMIN_TOTP_SECRET;
  const secondFactor =
    !otp ||
    new TOTP({ secret: otp }).validate({
      token: form.get("code") || "",
      window: 1,
    }) !== null;
  if (!valid || !secondFactor) {
    await sql(
      "INSERT INTO auth_events(event,occurred) VALUES('login_failed',?)",
      [now],
    );
    return fail("credentials");
  }
  const token = randomBytes(32).toString("hex");
  await conn.batch(
    [
      { sql: "DELETE FROM login_limits WHERE bucket=?", args: [bucket] },
      {
        sql: "INSERT INTO admin_sessions VALUES (?,?)",
        args: [tokenKey(token, password), now + ttl * 1000],
      },
      {
        sql: "INSERT INTO auth_events(event,occurred) VALUES('login',?)",
        args: [now],
      },
    ],
    "write",
  );
  if (process.env.AUTH_ALERT_URL) {
    try {
      const endpoint = new URL(process.env.AUTH_ALERT_URL);
      if (endpoint.protocol === "https:")
        await fetch(endpoint, {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(2000),
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            event: "admin_login",
            time: new Date(now).toISOString(),
          }),
        });
    } catch {
      console.warn("admin_alert_delivery_failed");
    }
  }
  return redirect(dest, { "Set-Cookie": cookie(req, token, ttl) });
}
async function signOut(req) {
  if (!validPost(req)) return new Response("Invalid origin", { status: 403 });
  const token = tokenFrom(req);
  if (token && process.env.ADMIN_PASSWORD)
    await sql("DELETE FROM admin_sessions WHERE token_key=?", [
      tokenKey(token, process.env.ADMIN_PASSWORD),
    ]);
  return redirect("/admin/login", { "Set-Cookie": cookie(req, "", 0) });
}

export async function login(req) {
  try {
    return await signIn(req);
  } catch (e) {
    return failure("login", e);
  }
}
export async function logout(req) {
  try {
    return await signOut(req);
  } catch (e) {
    return failure("logout", e);
  }
}
