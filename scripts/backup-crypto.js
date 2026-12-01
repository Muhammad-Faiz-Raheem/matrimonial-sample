import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
const [mode, input, output] = process.argv.slice(2);
if (!/^[a-f0-9]{64}$/i.test(process.env.BACKUP_KEY || ""))
  throw Error("Set BACKUP_KEY to a 32-byte hex key.");
const key = Buffer.from(process.env.BACKUP_KEY, "hex");
const bytes = await readFile(input);
let result;
if (mode === "seal") {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(bytes), cipher.final()]);
  result = Buffer.concat([
    Buffer.from("MEHR1"),
    iv,
    cipher.getAuthTag(),
    encrypted,
  ]);
} else if (mode === "open" && bytes.subarray(0, 5).toString() === "MEHR1") {
  const decipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(5, 17));
  decipher.setAuthTag(bytes.subarray(17, 33));
  result = Buffer.concat([
    decipher.update(bytes.subarray(33)),
    decipher.final(),
  ]);
} else throw Error("Supply seal INPUT OUTPUT or open INPUT OUTPUT.");
await writeFile(output, result, { flag: "wx", mode: 0o600 });
