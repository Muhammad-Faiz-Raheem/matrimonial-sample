import { sql } from "../../../lib/database.js";
import { failure } from "../../../lib/config.js";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    await sql("SELECT 1");
    return Response.json(
      { ready: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return failure("database_health", e);
  }
}
