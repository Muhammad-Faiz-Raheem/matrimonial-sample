import { adminApi } from "../../../../lib/adminApi.js";
import { defaults, validate } from "../../../../shared/settings.js";
export const dynamic = "force-dynamic";
export const GET = (req) => adminApi(req, "brand", defaults, validate);
export const PUT = GET;
