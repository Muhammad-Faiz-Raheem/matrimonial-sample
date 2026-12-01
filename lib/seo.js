import { pages, keywordList } from "../shared/pages.js";
import { brand, content } from "./store.js";
import { canonical } from "./config.js";
export const origin = canonical;
export async function metadata(key) {
  const s = (await content(key)).settings,
    b = await brand(),
    base = origin(),
    url = base ? base + pages[key].path : null;
  const title = s.title + " | " + b.name;
  return {
    title,
    description: s.description,
    robots: { index: !!base, follow: !!base },
    ...(url
      ? {
          metadataBase: new URL(base),
          alternates: { canonical: url },
          openGraph: {
            title,
            description: s.description,
            url,
            type: "website",
            siteName: b.name,
            images: [base + s.image],
          },
          twitter: {
            card: "summary_large_image",
            title,
            description: s.description,
            images: [base + s.image],
          },
        }
      : {}),
  };
}
export async function structuredData(key) {
  const base = origin();
  if (!base) return null;
  const b = await brand(),
    page = pages[key],
    s = (await content(key)).settings;
  const organization = {
    "@type": "Organization",
    "@id": base + "/#organization",
    name: b.name,
    url: base,
    ...(b.email ? { email: b.email } : {}),
    ...(b.phone ? { telephone: b.phone } : {}),
  };
  const items = [{ name: "Home", url: base + "/" }];
  if (key !== "home") {
    if (page.path.startsWith("/services/"))
      items.push({ name: "Services", url: base + "/services" });
    items.push({ name: page.label, url: base + page.path });
  }
  const graph = [
    organization,
    {
      "@type": "WebPage",
      "@id": base + page.path + "#page",
      url: base + page.path,
      name: s.title,
      description: s.description,
      ...(keywordList(s.keywords).length
        ? { keywords: keywordList(s.keywords) }
        : {}),
    },
  ];
  if (items.length > 1)
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: items.map((i, n) => ({
        "@type": "ListItem",
        position: n + 1,
        name: i.name,
        item: i.url,
      })),
    });
  if (page.path.startsWith("/services/"))
    graph.push({
      "@type": "Service",
      name: s.heading,
      description: s.intro,
      url: base + page.path,
      provider: { "@id": organization["@id"] },
    });
  return { "@context": "https://schema.org", "@graph": graph };
}
