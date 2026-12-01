import Admin from "../../src/views/Admin.jsx";
import { requireAdmin } from "../../lib/require-admin.js";
export default async function Page() {
  await requireAdmin("/admin");
  return <Admin />;
}
