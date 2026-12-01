import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authorize } from "../server/session.js";
export async function requireAdmin(path) {
  const denial = await authorize({ headers: await headers() });
  if (denial?.status === 401)
    redirect("/admin/login?next=" + encodeURIComponent(path));
  if (denial) throw Error("Admin temporarily unavailable");
}
