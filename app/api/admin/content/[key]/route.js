import { adminApi } from "../../../../../lib/adminApi.js";
import {
  pages,
  initialContent,
  validContent,
} from "../../../../../shared/pages.js";
export const dynamic = "force-dynamic";
export async function GET(req, { params }) {
  const { key } = await params;
  if (!Object.hasOwn(pages, key))
    return Response.json({ error: "Unknown page" }, { status: 404 });
  return adminApi(req, "page:" + key, initialContent(key), validContent);
}
export const PUT = GET;
