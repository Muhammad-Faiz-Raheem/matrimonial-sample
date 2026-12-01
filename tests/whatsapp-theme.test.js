import test from "node:test";
import assert from "node:assert/strict";
import { defaults, validate } from "../shared/settings.js";
import { whatsappTheme } from "../shared/whatsappTheme.js";
test("WhatsApp text supports a saved hex colour and automatic contrast", () => {
  const custom = { ...defaults, textColor: "#f2debb" };
  assert.ok(validate(custom));
  assert.equal(whatsappTheme(custom)["--wa-text"], "#f2debb");
  assert.equal(validate({ ...custom, textColor: "red" }), false);
  assert.equal(
    whatsappTheme({ ...defaults, fill: "#ffffff" })["--wa-text"],
    "#101010",
  );
  assert.equal(
    whatsappTheme({ ...defaults, fill: "#121212" })["--wa-text"],
    "#ffffff",
  );
});
