import { randomBytes } from "node:crypto";
import { expect, test } from "vitest";
import { decrypt, encrypt, parseEncryptionKey } from "./crypto";

const key = randomBytes(32);

test("decrypts what it encrypted", () => {
  const payload = encrypt("123:secret", key, "bot-1");
  expect(payload).not.toContain("secret");
  expect(decrypt(payload, key, "bot-1")).toBe("123:secret");
});

test("never produces the same ciphertext twice", () => {
  expect(encrypt("x", key, "bot-1")).not.toBe(encrypt("x", key, "bot-1"));
});

test("rejects another key, another row and tampering", () => {
  const payload = encrypt("123:secret", key, "bot-1");
  const [version, iv, tag, ciphertext] = payload.split(".");
  const flipped = Buffer.from(ciphertext, "base64url");
  flipped[0] ^= 1;

  expect(() => decrypt(payload, randomBytes(32), "bot-1")).toThrow();
  expect(() => decrypt(payload, key, "bot-2")).toThrow();
  expect(() =>
    decrypt([version, iv, tag, flipped.toString("base64url")].join("."), key, "bot-1"),
  ).toThrow();
});

test("only accepts 32-byte keys", () => {
  expect(parseEncryptionKey(key.toString("base64"))).toEqual(key);
  expect(() => parseEncryptionKey(undefined)).toThrow("32 bytes");
  expect(() => parseEncryptionKey("c2hvcnQ=")).toThrow("32 bytes");
});
