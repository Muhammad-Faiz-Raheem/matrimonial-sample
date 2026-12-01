import PublicPage from "../../lib/PublicPage.jsx";
import { metadata } from "../../lib/seo.js";
export function generateMetadata() {
  return metadata("contact");
}
export default async function Page({ searchParams }) {
  return <PublicPage id="contact" service={(await searchParams).service} />;
}
