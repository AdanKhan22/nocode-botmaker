import { createHash, timingSafeEqual } from "node:crypto";

export function isValidWebhookSecret(received: string | null, expected: string) {
  if (!received) return false;
  // Hashing gives equal lengths, which timingSafeEqual requires.
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(received), hash(expected));
}
