import { pages } from "../shared/pages.js";
import { origin } from "../lib/seo.js";
export const dynamic = "force-dynamic";
export default function sitemap() {
  const base = origin();
  return base ? Object.values(pages).map((p) => ({ url: base + p.path })) : [];
}
