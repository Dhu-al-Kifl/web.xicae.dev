import type { MiddlewareHandler } from 'hono';

export interface QuotaEntry {
  count: number;
  resetAt: number;
  burstTimestamps: number[];
}

// In-memory sliding window quota tracking at worker edge
const quotaStore = new Map<string, QuotaEntry>();

// Cleanup stale entries every 15 minutes to prevent memory leak
const CLEANUP_INTERVAL_MS = 15 * 60 * 1000;
let lastCleanup = Date.now();

function purgeExpiredEntries() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;

  for (const [key, entry] of quotaStore.entries()) {
    if (now > entry.resetAt && entry.burstTimestamps.length === 0) {
      quotaStore.delete(key);
    }
  }
}

export interface FreemiumConfig {
  freeQuotaPerDay: number;
  burstLimitPerSecond: number;
}

const DEFAULT_CONFIG: FreemiumConfig = {
  freeQuotaPerDay: 5,
  burstLimitPerSecond: 20
};

export interface QuotaCheckResult {
  allowed: boolean;
  isBurstThrottled: boolean;
  remainingFree: number;
  limit: number;
  resetAt: number;
}

export function checkAndConsumeQuota(ip: string, config = DEFAULT_CONFIG): QuotaCheckResult {
  purgeExpiredEntries();

  const now = Date.now();
  const DAY_MS = 24 * 60 * 60 * 1000;

  let entry = quotaStore.get(ip);

  // Initialize or reset if window has passed
  if (!entry || now > entry.resetAt) {
    entry = {
      count: 0,
      resetAt: now + DAY_MS,
      burstTimestamps: []
    };
    quotaStore.set(ip, entry);
  }

  // 1. Burst Rate Limiting (Abuse / DDoS Prevention)
  // Prune timestamps older than 1 second
  entry.burstTimestamps = entry.burstTimestamps.filter(t => now - t < 1000);
  if (entry.burstTimestamps.length >= config.burstLimitPerSecond) {
    return {
      allowed: false,
      isBurstThrottled: true,
      remainingFree: Math.max(0, config.freeQuotaPerDay - entry.count),
      limit: config.freeQuotaPerDay,
      resetAt: entry.resetAt
    };
  }
  entry.burstTimestamps.push(now);

  // 2. Daily Free Quota Check
  if (entry.count < config.freeQuotaPerDay) {
    entry.count += 1;
    return {
      allowed: true,
      isBurstThrottled: false,
      remainingFree: config.freeQuotaPerDay - entry.count,
      limit: config.freeQuotaPerDay,
      resetAt: entry.resetAt
    };
  }

  // Free quota exhausted
  return {
    allowed: false,
    isBurstThrottled: false,
    remainingFree: 0,
    limit: config.freeQuotaPerDay,
    resetAt: entry.resetAt
  };
}
