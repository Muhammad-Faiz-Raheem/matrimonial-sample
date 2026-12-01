import test from "node:test";
import assert from "node:assert/strict";
import { defaults, validate } from "../shared/settings.js";
import { authorize } from "../server/session.js";
import { handleApi } from "../server/api.js";
process.env.ADMIN_ORIGINS = "https://example.test";
const origin = "https://example.test";
function request(path, options) {
  return new Request(origin + path, options);
}
test("admin requires configured credentials", async () => {
  assert.equal((await authorize(request("/admin"), "")).status, 503);
  assert.equal((await authorize(request("/admin"), "secret")).status, 401);
  assert.equal(
    (await authorize(request("/admin"), "secret")).headers.has(
      "www-authenticate",
    ),
    false,
  );
});
test("settings validation includes international numbers and permitted themes", () => {
  assert.ok(validate(defaults));
  assert.ok(validate({ ...defaults, whatsapp: "+92 300 1234567" }));
  assert.equal(validate({ ...defaults, phone: "abc" }), false);
  assert.equal(validate({ ...defaults, width: 7 }), false);
});
test("same-origin settings save becomes public; stale and cross-origin writes are rejected", async () => {
  let data = null;
  const store = {
    read: () => data,
    write: (settings, rev) => {
      if ((data?.revision || "new") !== rev) return null;
      data = { settings, revision: "one" };
      return "one";
    },
  };
  const put = (rev, from = origin) =>
    handleApi(
      request("/api/admin/settings", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          origin: from,
          "if-match": rev,
        },
        body: JSON.stringify({ ...defaults, name: "Example Bureau" }),
      }),
      store,
    );
  assert.equal((await put("new", "https://other.test")).status, 403);
  assert.equal((await put("new")).status, 200);
  assert.equal((await put("new")).status, 409);
  assert.equal(
    (await (await handleApi(request("/api/settings"), store)).json()).name,
    "Example Bureau",
  );
});
