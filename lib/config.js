export function httpsOrigin(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" &&
      u.pathname === "/" &&
      !u.search &&
      !u.hash &&
      !u.username &&
      !u.password
      ? u.origin
      : null;
  } catch {
    return null;
  }
}
export function canonical() {
  return process.env.VERCEL_ENV === "preview" ||
    process.env.DEPLOY_ENV === "staging"
    ? null
    : httpsOrigin(process.env.SITE_URL);
}
export function trustedOrigin(req) {
  const source = req.headers.get("origin");
  if (!source) return null;
  const allowed = [
    httpsOrigin(process.env.SITE_URL),
    ...(process.env.ADMIN_ORIGINS || "").split(",").map(httpsOrigin),
  ];
  if (process.env.VERCEL_URL)
    allowed.push(httpsOrigin("https://" + process.env.VERCEL_URL));
  const u = new URL(req.url);
  if (
    !["production", "staging"].includes(process.env.DEPLOY_ENV) &&
    !process.env.SITE_URL &&
    ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname) &&
    !process.env.VERCEL
  )
    allowed.push(u.origin);
  return allowed.includes(source) ? source : null;
}
export function failure(event, error) {
  const id = crypto.randomUUID();
  console.error(
    JSON.stringify({
      event,
      id,
      code: typeof error?.code === "string" ? error.code : "unavailable",
    }),
  );
  return Response.json(
    { error: "Service temporarily unavailable. Please retry.", reference: id },
    {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "10" },
    },
  );
}
