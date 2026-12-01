import { brand } from "../../../lib/store.js";
export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json(await brand(), {
    headers: { "Cache-Control": "no-store" },
  });
}
