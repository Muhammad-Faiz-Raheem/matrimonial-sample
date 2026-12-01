import { authorize } from "../../../../../server/session.js";
import { sql } from "../../../../../lib/database.js";
import { failure } from "../../../../../lib/config.js";
export async function GET(req, { params }) {
  const denied = await authorize(req);
  if (denied) return denied;
  try {
    const { id } = await params;
    const { rows } = await sql(
      "SELECT payload FROM record_history WHERE id=?",
      [id],
    );
    return rows.length
      ? Response.json(JSON.parse(rows[0].payload), {
          headers: { "Cache-Control": "no-store" },
        })
      : new Response(null, { status: 404 });
  } catch (e) {
    return failure("history", e);
  }
}
