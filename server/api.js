import { trustedOrigin } from "../lib/config.js";
import { defaults, validate } from "../shared/settings.js";
export async function handleApi(req, storage, validator = validate) {
  const url = new URL(req.url),
    admin = url.pathname.startsWith("/api/admin/");
  const reply = (body, status = 200) =>
    Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (!admin && url.pathname !== "/api/settings")
    return reply({ error: "Not found" }, 404);
  if (req.method === "GET") {
    const state = (await storage.read()) || {
      settings: defaults,
      revision: "new",
    };
    return reply(admin ? state : state.settings);
  }
  if (!admin || req.method !== "PUT")
    return reply({ error: "Method not allowed" }, 405);
  if (!trustedOrigin(req)) return reply({ error: "Invalid origin" }, 403);
  if (
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return reply({ error: "JSON required" }, 415);
  const reader = req.body?.getReader();
  if (!reader) return reply({ error: "Settings required" }, 400);
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 225000) {
      await reader.cancel();
      return reply({ error: "Logo is too large" }, 413);
    }
    chunks.push(value);
  }
  let settings;
  try {
    settings = JSON.parse(await new Blob(chunks).text());
  } catch {
    return reply({ error: "Invalid JSON" }, 400);
  }
  if (!validator(settings))
    return reply(
      {
        error:
          "Some fields are missing or invalid. Check the values and field lengths.",
      },
      422,
    );
  const rev = req.headers.get("if-match");
  if (!rev) return reply({ error: "Reload settings before saving" }, 428);
  const revision = await storage.write(settings, rev);
  return revision
    ? reply({ revision })
    : reply(
        { error: "Another tab saved newer changes. Reload before editing." },
        409,
      );
}
