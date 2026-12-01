import { authorize } from "../server/session.js";
import { handleApi } from "../server/api.js";
import { readRecord, writeRecord } from "./store.js";
import { failure } from "./config.js";
import { PNG } from "pngjs";
function validLogo(data) {
  if (!data) return true;
  try {
    const bytes = Buffer.from(data.split(",")[1], "base64");
    if (bytes.length < 33) return false;
    const width = bytes.readUInt32BE(16),
      height = bytes.readUInt32BE(20);
    if (!width || !height || width > 160 || height > 160) return false;
    const decoded = PNG.sync.read(bytes, { checkCRC: true });
    return decoded.width === width && decoded.height === height;
  } catch {
    return false;
  }
}
export async function adminApi(req, key, fallback, validator) {
  try {
    const denial = await authorize(req);
    if (denial) return denial;
    return await handleApi(
      req,
      {
        read: () => readRecord(key, fallback),
        write: (s, rev) => writeRecord(key, s, rev),
      },
      (s) => validator(s) && (key !== "brand" || validLogo(s.logo)),
    );
  } catch (e) {
    return failure("admin_record", e);
  }
}
