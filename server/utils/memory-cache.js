
/**
 * In-Memory Cache Manager
 * High-speed memory caching for frequently accessed data
 */

class MemoryCacheManager {
    constructor() {
        this.cache = new Map();
        this.stats = {
            hits: 0,
            misses: 0,
            sets: 0,
            deletes: 0
        };
        
        // Cache configuration
        this.maxSize = 1000; // Maximum cache entries
        this.defaultTTL = 300000; // 5 minutes default TTL
        this.cleanupInterval = 60000; // 1 minute cleanup interval
        
        // Start periodic cleanup
        this.startCleanup();
    }
    
    /**
     * Set cache entry with TTL
     */
    set(key, value, ttl = this.defaultTTL) {
        // Remove oldest entries if cache is full
        if (this.cache.size >= this.maxSize) {
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
        }
        
        this.cache.set(key, {
            value: value,
            expires: Date.now() + ttl,
            created: Date.now()
        });
        
        this.stats.sets++;
        return true;
    }
    
    /**
     * Get cache entry
     */
    get(key) {
        const entry = this.cache.get(key);
        
        if (!entry) {
            this.stats.misses++;
            return null;
        }
        
        if (Date.now() > entry.expires) {
            this.cache.delete(key);
            this.stats.misses++;
            return null;
        }
        
        this.stats.hits++;
        return entry.value;
    }
    
    /**
     * Delete cache entry
     */
    delete(key) {
        const deleted = this.cache.delete(key);
        if (deleted) {
            this.stats.deletes++;
        }
        return deleted;
    }
    
    /**
     * Clear all cache entries
     */
    clear() {
        const size = this.cache.size;
        this.cache.clear();
        this.stats.deletes += size;
        return size;
    }
    
    /**
     * Get cache statistics
     */
    getStats() {
        const hitRate = this.stats.hits / (this.stats.hits + this.stats.misses) * 100;
        
        return {
            size: this.cache.size,
            maxSize: this.maxSize,
            hits: this.stats.hits,
            misses: this.stats.misses,
            hitRate: isNaN(hitRate) ? 0 : hitRate.toFixed(2) + '%',
            sets: this.stats.sets,
            deletes: this.stats.deletes
        };
    }
    
    /**
     * Start periodic cleanup of expired entries
     */
    startCleanup() {
        setInterval(() => {
            const now = Date.now();
            let cleaned = 0;
            
            for (const [key, entry] of this.cache.entries()) {
                if (now > entry.expires) {
                    this.cache.delete(key);
                    cleaned++;
                }
            }
            
            if (cleaned > 0) {
                console.log(`🧹 Memory cache cleanup: removed ${cleaned} expired entries`);
            }
        }, this.cleanupInterval);
    }
    
    /**
     * Cache wrapper for functions
     */
    wrap(key, fn, ttl = this.defaultTTL) {
        return async (...args) => {
            const cacheKey = `${key}:${JSON.stringify(args)}`;
            
            // Try to get from cache first
            const cached = this.get(cacheKey);
            if (cached !== null) {
                return cached;
            }
            
            // Execute function and cache result
            try {
                const result = await fn(...args);
                this.set(cacheKey, result, ttl);
                return result;
            } catch (error) {
                throw error;
            }
        };
    }
}

module.exports = new MemoryCacheManager();
