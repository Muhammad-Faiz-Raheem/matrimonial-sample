import { requireAdmin } from "../../../lib/require-admin.js";
import { sql } from "../../../lib/database.js";
import { pages } from "../../../shared/pages.js";
import Restore from "./restore.jsx";
export default async function History() {
  await requireAdmin("/admin/history");
  const { rows } = await sql(
    "SELECT id,key,changed FROM record_history ORDER BY id DESC LIMIT 30",
  );
  return (
    <main className="wrap block">
      <a href="/admin">Site settings</a>
      <h1>Edit history</h1>
      <p>
        Restore an earlier version as a new edit. The current version is also
        kept.
      </p>
      {rows.length ? (
        rows.map((r) => (
          <section key={r.id}>
            <h3>
              {r.key === "brand"
                ? "Business settings"
                : pages[r.key.slice(5)]?.label}
            </h3>
            <p>{new Date(r.changed * 1000).toISOString()}</p>
            <Restore id={r.id} recordKey={r.key} />
          </section>
        ))
      ) : (
        <p>No earlier versions yet.</p>
      )}
    </main>
  );
}
