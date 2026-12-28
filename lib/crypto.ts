import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// AES-256-GCM, stored as "v1.<iv>.<tag>.<ciphertext>" in base64url.
const VERSION = "v1";

export function parseEncryptionKey(value: string | undefined) {
  const key = Buffer.from(value ?? "", "base64");
  if (key.length !== 32) {
    throw new Error("TOKEN_ENCRYPTION_KEY must be 32 bytes in base64 (openssl rand -base64 32)");
  }
  return key;
}

/** `context` (the row's id) must match on decrypt, so a ciphertext can't be moved between rows. */
export function encrypt(plaintext: string, key: Buffer, context: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv).setAAD(Buffer.from(context));
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const parts = [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString("base64url"));
  return [VERSION, ...parts].join(".");
}

export function decrypt(payload: string, key: Buffer, context: string) {
  const [version, ...parts] = payload.split(".");
  if (version !== VERSION || parts.length !== 3) throw new Error("Unknown ciphertext format");
  const [iv, tag, ciphertext] = parts.map((part) => Buffer.from(part, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", key, iv, { authTagLength: 16 })
    .setAAD(Buffer.from(context))
    .setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}
