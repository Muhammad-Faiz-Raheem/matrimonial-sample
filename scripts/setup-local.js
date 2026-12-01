import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!process.env.ADMIN_PASSWORD && !existsSync(".env.local")) {
  writeFileSync(
    ".env.local",
    "ADMIN_PASSWORD=" + randomBytes(24).toString("hex") + "\n",
    { mode: 0o600, flag: "wx" },
  );
  console.log("Local admin password saved in .env.local. Username: admin.");
}
