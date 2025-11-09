const WINDOW = 60 * 1000;
const LIMIT = 30;

const hits = new Map<string, { count: number; expires: number }>();

export function rateLimit(key: string, limit = LIMIT, windowMs = WINDOW) {
  const now = Date.now();
  const record = hits.get(key);

  if (record && record.expires > now) {
    if (record.count >= limit) {
      return { success: false, retryAfter: record.expires - now };
    }
    record.count += 1;
    return { success: true };
  }

  hits.set(key, { count: 1, expires: now + windowMs });
  return { success: true };
}
