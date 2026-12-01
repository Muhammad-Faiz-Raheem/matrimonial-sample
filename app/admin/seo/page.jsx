import SeoEditor from "../../../src/views/SeoEditor.jsx";
import { requireAdmin } from "../../../lib/require-admin.js";
export default async function Page() {
  await requireAdmin("/admin/seo");
  return <SeoEditor />;
}
