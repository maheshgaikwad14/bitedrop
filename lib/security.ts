import { createHash, timingSafeEqual } from "crypto";
import { headers } from "next/headers";

/**
 * Strips ASCII control characters and collapses excessive whitespace.
 */
export function sanitizeText(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Timing-safe comparison for secrets/PINs using SHA-256 digests so
 * comparison time does not leak secret length or prefix matches.
 */
export function safeEqualSecret(input: string, expected: string): boolean {
  if (!input || !expected) return false;
  const inputHash = createHash("sha256").update(input, "utf8").digest();
  const expectedHash = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(inputHash, expectedHash);
}

// In-memory sliding-window rate limiter (best-effort per server instance)
const buckets = new Map<string, { count: number; resetAt: number }>();

function pruneExpired(now: number) {
  if (buckets.size < 500) return;
  for (const [k, v] of buckets.entries()) {
    if (v.resetAt <= now) buckets.delete(k);
  }
}

export async function checkRateLimit(
  namespace: string,
  limit: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const now = Date.now();
  pruneExpired(now);

  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip")?.trim() ||
    "unknown";

  const key = `${namespace}:${ip}`;
  const entry = buckets.get(key);

  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export const ORDER_CODE_RE = /^BD-\d{6}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RE = /^\+?\d{8,15}$/;
