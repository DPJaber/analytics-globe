// Bounded, process-local cache. No synchronous disk IO on the analytics request path.
export class ReportCache {
  constructor(maxEntries = 300, now = Date.now) {
    this.entries = new Map();
    this.inFlight = new Map();
    this.maxEntries = maxEntries;
    this.now = now;
  }

  async load(key, ttl, loader, refresh = false) {
    const entry = this.entries.get(key);
    if (!refresh && entry && entry.expires > this.now()) {
      this.entries.delete(key);
      this.entries.set(key, entry);
      return { value: entry.value, cache: 'HIT' };
    }
    if (this.inFlight.has(key)) return this.inFlight.get(key);
    const pending = Promise.resolve().then(loader).then((value) => {
      this.entries.delete(key);
      this.entries.set(key, { value, expires: this.now() + ttl });
      while (this.entries.size > this.maxEntries) this.entries.delete(this.entries.keys().next().value);
      return { value, cache: 'MISS' };
    }).finally(() => this.inFlight.delete(key));
    this.inFlight.set(key, pending);
    return pending;
  }

  cleanup() {
    let removed = 0;
    for (const [key, entry] of this.entries) {
      if (entry.expires <= this.now()) { this.entries.delete(key); removed++; }
    }
    return removed;
  }

  stats() {
    return { entries: this.entries.size, inFlight: this.inFlight.size, storage: 'process-memory', maxEntries: this.maxEntries };
  }
}

export const reportCache = new ReportCache();

export function cacheKey(property, query, report, filter = null) {
  return JSON.stringify(['ga-v3', property.id, property.propertyId, property.clientEmail,
    query.mode, query.dateRange, query.startDate, query.endDate, report, filter]);
}

export function cacheTTL(query) {
  if (query.mode === 'realtime') return 10_000;
  return query.endDate === 'today' ? 60_000 : 300_000;
}

export class RequestLimiter {
  constructor(limit = 3, maxQueue = 50) {
    this.limit = limit;
    this.maxQueue = maxQueue;
    this.active = 0;
    this.queue = [];
  }

  async run(task, signal) {
    signal?.throwIfAborted();
    if (this.active >= this.limit) {
      if (this.queue.length >= this.maxQueue) {
        const error = new Error('Analytics is busy. Please try again shortly.');
        error.status = 429;
        throw error;
      }
      await new Promise((resolve, reject) => {
        const waiter = { resolve, reject };
        const onAbort = () => {
          const index = this.queue.indexOf(waiter);
          if (index !== -1) this.queue.splice(index, 1);
          reject(signal.reason);
        };
        waiter.resolve = () => { signal?.removeEventListener('abort', onAbort); resolve(); };
        this.queue.push(waiter);
        signal?.addEventListener('abort', onAbort, { once: true });
      });
    } else {
      this.active++;
    }
    try {
      signal?.throwIfAborted();
      return await task();
    } finally {
      // Transfer the slot directly so new arrivals cannot jump ahead of queued work.
      const next = this.queue.shift();
      if (next) next.resolve();
      else this.active--;
    }
  }
}
