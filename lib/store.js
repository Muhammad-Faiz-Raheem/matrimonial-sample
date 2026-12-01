import { randomUUID } from "node:crypto";
import { cache } from "react";
import { defaults } from "../shared/settings.js";
import { initialContent } from "../shared/pages.js";
import { sql } from "./database.js";
import { failure } from "./config.js";
export async function readRecord(key, fallback) {
  const { rows } = await sql(
    "SELECT revision,payload FROM records WHERE key=?",
    [key],
  );
  return rows.length
    ? {
        settings: { ...fallback, ...JSON.parse(rows[0].payload) },
        revision: rows[0].revision,
      }
    : { settings: fallback, revision: "new" };
}
export async function writeRecord(key, s, prior) {
  const rev = randomUUID(),
    json = JSON.stringify(s);
  const r =
    prior === "new"
      ? await sql("INSERT OR IGNORE INTO records VALUES (?,?,?)", [
          key,
          rev,
          json,
        ])
      : await sql(
          "UPDATE records SET revision=?,payload=? WHERE key=? AND revision=?",
          [rev, json, key, prior],
        );
  return r.rowsAffected ? rev : null;
}
let lastGood;
export const snapshot = cache(async () => {
  try {
    const { rows } = await sql("SELECT key,revision,payload FROM records");
    lastGood = Object.fromEntries(
      rows.map((r) => [
        r.key,
        { settings: JSON.parse(r.payload), revision: r.revision },
      ]),
    );
    return lastGood;
  } catch (e) {
    failure("public_content_unavailable", e);
    return lastGood || {};
  }
});
export async function brand() {
  return { ...defaults, ...(await snapshot()).brand?.settings };
}
export async function content(key) {
  const r = (await snapshot())["page:" + key];
  return {
    settings: { ...initialContent(key), ...r?.settings },
    revision: r?.revision || "new",
  };
}
