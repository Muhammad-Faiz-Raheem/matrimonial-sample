import PublicPage from "../../../lib/PublicPage.jsx";
import { metadata } from "../../../lib/seo.js";
export function generateMetadata() {
  return metadata("family");
}
export default function Page() {
  return <PublicPage id="family" />;
}
