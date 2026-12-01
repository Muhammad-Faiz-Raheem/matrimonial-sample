import { NextResponse } from "next/server";
import { authorize } from "./server/session.js";
export async function proxy(req) {
  const path = req.nextUrl.pathname,
    admin = path.startsWith("/admin") || path.startsWith("/api/admin/");
  if (admin && path !== "/admin/login") {
    const denial = await authorize(req);
    if (denial) {
      if (denial.status === 401 && path.startsWith("/admin")) {
        const dest = ["/admin/seo", "/admin/history"].includes(path)
          ? path
          : "/admin";
        const url = req.nextUrl.clone();
        url.pathname = "/admin/login";
        url.search = "";
        url.searchParams.set("next", dest);
        const r = NextResponse.redirect(url);
        r.headers.set("Cache-Control", "private, no-store");
        return r;
      }
      return denial;
    }
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp =
    "default-src 'self'; script-src 'self' 'nonce-" +
    nonce +
    "' 'strict-dynamic'" +
    (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "") +
    "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'" +
    (process.env.NODE_ENV === "development" ? " ws: wss:" : "") +
    "; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";
  const h = new Headers(req.headers);
  h.set("content-security-policy", csp);
  h.set("x-nonce", nonce);
  const r = NextResponse.next({ request: { headers: h } });
  r.headers.set("Content-Security-Policy", csp);
  if (admin || path.startsWith("/api/"))
    r.headers.set("Cache-Control", "private, no-store");
  return r;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|assets/|favicon.ico).*)"],
};
