// src/lib/api/sqliteCache.js
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

class SQLiteCache {
  constructor() {
    // Use /tmp on Vercel (serverless has read-only filesystem except /tmp)
    // Use .cache locally for persistence
    const isVercel =
      process.env.VERCEL === "1" || process.env.VERCEL === "true";
    const cacheDir = isVercel
      ? "/tmp/.cache"
      : path.join(process.cwd(), ".cache");
    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    const dbPath = path.join(cacheDir, "analytics.db");

    try {
      this.db = new Database(dbPath);
      this.db.pragma("journal_mode = WAL");
      this.db.pragma("synchronous = NORMAL");
      this.db.pragma("cache_size = 10000");
      this.db.pragma("temp_store = MEMORY");
      this.db.pragma("mmap_size = 30000000000");
      this.init();
    } catch (error) {
      console.error("Failed to initialize SQLite cache:", error);
      this.db = new Database(":memory:");
      this.init();
    }

    this.preparedStatements = {
      set: null,
      get: null,
      delete: null,
      setGeocode: null,
      getGeocode: null,
    };

    this.initPreparedStatements();
  }

  init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS cache (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        expires INTEGER NOT NULL,
        created INTEGER NOT NULL
      ) WITHOUT ROWID;
      
      CREATE INDEX IF NOT EXISTS idx_expires ON cache(expires);
      
      CREATE TABLE IF NOT EXISTS geocode (
        location TEXT PRIMARY KEY,
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        source TEXT NOT NULL,
        created INTEGER NOT NULL
      ) WITHOUT ROWID;
      
      CREATE INDEX IF NOT EXISTS idx_geocode_created ON geocode(created);
    `);

    this.cleanup();
    console.log("✅ SQLite cache initialized with optimizations");
  }

  initPreparedStatements() {
    this.preparedStatements.set = this.db.prepare(`
      INSERT OR REPLACE INTO cache (key, value, expires, created)
      VALUES (?, ?, ?, ?)
    `);

    this.preparedStatements.get = this.db.prepare(`
      SELECT value, expires FROM cache WHERE key = ?
    `);

    this.preparedStatements.delete = this.db.prepare(
      "DELETE FROM cache WHERE key = ?"
    );

    this.preparedStatements.setGeocode = this.db.prepare(`
      INSERT OR REPLACE INTO geocode (location, lat, lng, source, created)
      VALUES (?, ?, ?, ?, ?)
    `);

    this.preparedStatements.getGeocode = this.db.prepare(`
      SELECT lat, lng, source FROM geocode WHERE location = ?
    `);
  }

  set(key, value, ttlMs = 600000) {
    try {
      this.preparedStatements.set.run(
        key,
        JSON.stringify(value),
        Date.now() + ttlMs,
        Date.now()
      );
      return true;
    } catch (error) {
      console.error("Cache set error:", error);
      return false;
    }
  }

  get(key) {
    try {
      const row = this.preparedStatements.get.get(key);
      if (!row) return null;

      if (Date.now() > row.expires) {
        this.delete(key);
        return null;
      }

      return JSON.parse(row.value);
    } catch (error) {
      console.error("Cache get error:", error);
      return null;
    }
  }

  delete(key) {
    try {
      this.preparedStatements.delete.run(key);
      return true;
    } catch (error) {
      console.error("Cache delete error:", error);
      return false;
    }
  }

  cleanup() {
    try {
      const stmt = this.db.prepare("DELETE FROM cache WHERE expires < ?");
      const result = stmt.run(Date.now());

      if (result.changes > 0) {
        console.log(`🧹 Cleaned up ${result.changes} expired cache entries`);
        if (result.changes > 100) {
          this.db.exec("VACUUM");
        }
      }

      return result.changes;
    } catch (error) {
      console.error("Cache cleanup error:", error);
      return 0;
    }
  }

  setGeocode(location, lat, lng, source) {
    try {
      this.preparedStatements.setGeocode.run(
        location,
        lat,
        lng,
        source,
        Date.now()
      );
      return true;
    } catch (error) {
      console.error("Geocode cache set error:", error);
      return false;
    }
  }

  getGeocode(location) {
    try {
      return this.preparedStatements.getGeocode.get(location);
    } catch (error) {
      console.error("Geocode cache get error:", error);
      return null;
    }
  }

  batchSet(entries) {
    const transaction = this.db.transaction((items) => {
      for (const { key, value, ttlMs = 600000 } of items) {
        this.preparedStatements.set.run(
          key,
          JSON.stringify(value),
          Date.now() + ttlMs,
          Date.now()
        );
      }
    });

    try {
      transaction(entries);
      return true;
    } catch (error) {
      console.error("Batch set error:", error);
      return false;
    }
  }

  getStats() {
    try {
      const cacheCount = this.db
        .prepare("SELECT COUNT(*) as count FROM cache")
        .get();
      const geocodeCount = this.db
        .prepare("SELECT COUNT(*) as count FROM geocode")
        .get();
      const expiredCount = this.db
        .prepare("SELECT COUNT(*) as count FROM cache WHERE expires < ?")
        .get(Date.now());

      return {
        totalCached: cacheCount.count,
        totalGeocoded: geocodeCount.count,
        expired: expiredCount.count,
        dbSize: this.getDatabaseSize(),
      };
    } catch (error) {
      console.error("Stats error:", error);
      return null;
    }
  }

  getDatabaseSize() {
    try {
      const isVercel =
        process.env.VERCEL === "1" || process.env.VERCEL === "true";
      const cacheDir = isVercel
        ? "/tmp/.cache"
        : path.join(process.cwd(), ".cache");
      const dbPath = path.join(cacheDir, "analytics.db");

      if (fs.existsSync(dbPath)) {
        const stats = fs.statSync(dbPath);
        return `${(stats.size / 1024 / 1024).toFixed(2)} MB`;
      }

      return "0 MB";
    } catch (error) {
      return "Unknown";
    }
  }

  close() {
    try {
      this.db.close();
      console.log("✅ SQLite cache closed");
    } catch (error) {
      console.error("Error closing cache:", error);
    }
  }
}

let cacheInstance = null;

export function getSQLiteCache() {
  if (!cacheInstance) {
    cacheInstance = new SQLiteCache();
  }
  return cacheInstance;
}

export const sqliteCache = getSQLiteCache();
