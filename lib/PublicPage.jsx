import Home from "../src/views/Home.jsx";
import About from "../src/views/About.jsx";
import Services from "../src/views/Services.jsx";
import Contact from "../src/views/Contact.jsx";
import { Header, Footer } from "../src/components/Layout.jsx";
import WhatsAppButton, {
  WhatsAppDialog,
} from "../src/components/WhatsAppButton.jsx";
import { pages, keywordList } from "../shared/pages.js";
import { content } from "./store.js";
import { structuredData } from "./seo.js";
const views = {
  home: Home,
  services: Services,
  about: About,
  contact: Contact,
};
function ServiceDetail({ id, copy }) {
  const related = Object.entries(pages).filter(
    ([k, p]) => p.path.startsWith("/services/") && k !== id,
  );
  return (
    <main id="main">
      <section className="banner">
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <a href="/">Home</a> / <a href="/services">Services</a> /{" "}
            {pages[id].label}
          </nav>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
        </div>
      </section>
      <section className="wrap block service-story">
        <img
          src={copy.image}
          width="720"
          height="480"
          className="feature-photo"
          alt={
            {
              "/assets/couple.webp": "Illustrative Pakistani wedding portrait",
              "/assets/family-tea.webp": "Two women sharing tea on a veranda",
              "/assets/invitation.webp":
                "Wedding invitation with jasmine and tea",
            }[copy.image]
          }
        />
        <div>
          {copy.body
            .split(/\n\s*\n/)
            .filter(Boolean)
            .map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          <div className="actions">
            <a className="button" href={"/contact?service=" + id}>
              Enquire about this service
            </a>
            <WhatsAppButton topic={pages[id].label}>WhatsApp</WhatsAppButton>
          </div>
        </div>
      </section>
      <section className="wrap related">
        <h2>Other ways to begin</h2>
        {related.map(([key, p]) => (
          <a className="textlink" key={key} href={p.path}>
            {p.label}
          </a>
        ))}
      </section>
    </main>
  );
}
async function RelatedTopics({ id, keywords }) {
  const topics = new Set(keywordList(keywords).map((tag) => tag.toLowerCase()));
  if (!topics.size) return null;
  const related = (
    await Promise.all(
      Object.entries(pages)
        .filter(([key]) => key !== id)
        .map(async ([key, page]) => {
          const other = (await content(key)).settings;
          const overlap = keywordList(other.keywords).filter((tag) =>
            topics.has(tag.toLowerCase()),
          ).length;
          return { url: page.path, title: other.heading, overlap };
        }),
    )
  )
    .filter((item) => item.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, 3);
  if (!related.length) return null;
  return (
    <nav className="wrap related" aria-label="Related reading">
      <h2>Related reading</h2>
      {related.map((item) => (
        <a key={item.url} className="textlink" href={item.url}>
          {item.title}
        </a>
      ))}
    </nav>
  );
}
export default async function PublicPage({ id, service }) {
  const View = views[id],
    copy = (await content(id)).settings,
    schema = await structuredData(id);
  const relatedTopics = <RelatedTopics id={id} keywords={copy.keywords} />;
  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header
        path={
          pages[id].path.startsWith("/services/") ? "/services" : pages[id].path
        }
      />
      {View ? (
        <View
          copy={copy}
          service={service}
          relatedTopics={id === "home" ? relatedTopics : undefined}
        />
      ) : (
        <ServiceDetail id={id} copy={copy} />
      )}
      {id !== "home" && relatedTopics}
      <Footer />
      <WhatsAppButton variant="floating" />
      <WhatsAppDialog />
    </>
  );
}
