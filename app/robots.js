import { origin } from "../lib/seo.js";
export const dynamic = "force-dynamic";
export default function robots() {
  const base = origin();
  return base
    ? {
        rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
        sitemap: base + "/sitemap.xml",
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
