
/**
 * Redis Cache Manager
 * Multi-layer caching strategy for optimal performance
 */

const redis = require('redis');

class RedisCacheManager {
    constructor() {
        this.client = redis.createClient({
            host: process.env.REDIS_HOST || 'localhost',
            port: process.env.REDIS_PORT || 6379,
            password: process.env.REDIS_PASSWORD,
            db: process.env.REDIS_DB || 0,
            retry_strategy: (options) => {
                if (options.error && options.error.code === 'ECONNREFUSED') {
                    return new Error('Redis server connection refused');
                }
                if (options.total_retry_time > 1000 * 60 * 60) {
                    return new Error('Retry time exhausted');
                }
                if (options.attempt > 10) {
                    return undefined;
                }
                return Math.min(options.attempt * 100, 3000);
            }
        });
        
        this.cacheKeys = {
            USER_PROFILE: 'user:profile:',
            LOAN_APPLICATION: 'loan:app:',
            DASHBOARD_STATS: 'dashboard:stats:',
            LOAN_LIST: 'loans:list:',
            NOTIFICATIONS: 'notifications:',
            PAYMENT_SCHEDULE: 'payments:schedule:',
            DOCUMENT_STATUS: 'documents:status:',
            COMPLIANCE_REPORT: 'compliance:report:'
        };
        
        this.defaultTTL = {
            USER_PROFILE: 1800,      // 30 minutes
            LOAN_APPLICATION: 900,    // 15 minutes
            DASHBOARD_STATS: 300,     // 5 minutes
            LOAN_LIST: 600,          // 10 minutes
            NOTIFICATIONS: 60,        // 1 minute
            PAYMENT_SCHEDULE: 3600,   // 1 hour
            DOCUMENT_STATUS: 300,     // 5 minutes
            COMPLIANCE_REPORT: 7200   // 2 hours
        };
        
        this.setupEventHandlers();
    }
    
    /**
     * Setup Redis event handlers
     */
    setupEventHandlers() {
        this.client.on('connect', () => {
            console.log('🔗 Redis cache connected');
        });
        
        this.client.on('error', (err) => {
            console.error('💥 Redis cache error:', err);
        });
        
        this.client.on('ready', () => {
            console.log('✅ Redis cache ready');
        });
    }
    
    /**
     * Cache user profile data
     */
    async cacheUserProfile(userId, profileData) {
        const key = this.cacheKeys.USER_PROFILE + userId;
        await this.setWithTTL(key, profileData, this.defaultTTL.USER_PROFILE);
        console.log(`📦 Cached user profile: ${userId}`);
    }
    
    /**
     * Get cached user profile
     */
    async getUserProfile(userId) {
        const key = this.cacheKeys.USER_PROFILE + userId;
        return await this.get(key);
    }
    
    /**
     * Cache loan application data
     */
    async cacheLoanApplication(loanId, loanData) {
        const key = this.cacheKeys.LOAN_APPLICATION + loanId;
        await this.setWithTTL(key, loanData, this.defaultTTL.LOAN_APPLICATION);
        console.log(`📦 Cached loan application: ${loanId}`);
    }
    
    /**
     * Get cached loan application
     */
    async getLoanApplication(loanId) {
        const key = this.cacheKeys.LOAN_APPLICATION + loanId;
        return await this.get(key);
    }
    
    /**
     * Cache dashboard statistics
     */
    async cacheDashboardStats(userId, stats) {
        const key = this.cacheKeys.DASHBOARD_STATS + userId;
        await this.setWithTTL(key, stats, this.defaultTTL.DASHBOARD_STATS);
        console.log(`📊 Cached dashboard stats: ${userId}`);
    }
    
    /**
     * Get cached dashboard statistics
     */
    async getDashboardStats(userId) {
        const key = this.cacheKeys.DASHBOARD_STATS + userId;
        return await this.get(key);
    }
    
    /**
     * Cache loan list with filters
     */
    async cacheLoanList(filterHash, loanList) {
        const key = this.cacheKeys.LOAN_LIST + filterHash;
        await this.setWithTTL(key, loanList, this.defaultTTL.LOAN_LIST);
        console.log(`📋 Cached loan list: ${filterHash}`);
    }
    
    /**
     * Get cached loan list
     */
    async getLoanList(filterHash) {
        const key = this.cacheKeys.LOAN_LIST + filterHash;
        return await this.get(key);
    }
    
    /**
     * Cache notifications
     */
    async cacheNotifications(userId, notifications) {
        const key = this.cacheKeys.NOTIFICATIONS + userId;
        await this.setWithTTL(key, notifications, this.defaultTTL.NOTIFICATIONS);
    }
    
    /**
     * Get cached notifications
     */
    async getNotifications(userId) {
        const key = this.cacheKeys.NOTIFICATIONS + userId;
        return await this.get(key);
    }
    
    /**
     * Invalidate user-related caches
     */
    async invalidateUserCaches(userId) {
        const patterns = [
            this.cacheKeys.USER_PROFILE + userId,
            this.cacheKeys.DASHBOARD_STATS + userId,
            this.cacheKeys.NOTIFICATIONS + userId
        ];
        
        for (const pattern of patterns) {
            await this.del(pattern);
        }
        
        console.log(`🗑️ Invalidated user caches: ${userId}`);
    }
    
    /**
     * Invalidate loan-related caches
     */
    async invalidateLoanCaches(loanId, userId) {
        const patterns = [
            this.cacheKeys.LOAN_APPLICATION + loanId,
            this.cacheKeys.DASHBOARD_STATS + userId,
            this.cacheKeys.PAYMENT_SCHEDULE + loanId,
            this.cacheKeys.DOCUMENT_STATUS + loanId
        ];
        
        // Invalidate loan list caches (pattern-based)
        const listKeys = await this.client.keys(this.cacheKeys.LOAN_LIST + '*');
        patterns.push(...listKeys);
        
        for (const pattern of patterns) {
            await this.del(pattern);
        }
        
        console.log(`🗑️ Invalidated loan caches: ${loanId}`);
    }
    
    /**
     * Generic cache operations
     */
    async set(key, value) {
        const serialized = JSON.stringify(value);
        await this.client.set(key, serialized);
    }
    
    async setWithTTL(key, value, ttl) {
        const serialized = JSON.stringify(value);
        await this.client.setex(key, ttl, serialized);
    }
    
    async get(key) {
        const value = await this.client.get(key);
        return value ? JSON.parse(value) : null;
    }
    
    async del(key) {
        await this.client.del(key);
    }
    
    async exists(key) {
        return await this.client.exists(key);
    }
    
    /**
     * Bulk cache operations
     */
    async mget(keys) {
        const values = await this.client.mget(keys);
        return values.map(value => value ? JSON.parse(value) : null);
    }
    
    async mset(keyValuePairs) {
        const serialized = [];
        for (let i = 0; i < keyValuePairs.length; i += 2) {
            serialized.push(keyValuePairs[i]);
            serialized.push(JSON.stringify(keyValuePairs[i + 1]));
        }
        await this.client.mset(serialized);
    }
    
    /**
     * Cache statistics
     */
    async getStats() {
        const info = await this.client.info();
        const keyspace = await this.client.info('keyspace');
        
        return {
            info: info,
            keyspace: keyspace,
            memory: await this.client.memory('usage'),
            connected: this.client.connected
        };
    }
    
    /**
     * Flush specific cache patterns
     */
    async flushPattern(pattern) {
        const keys = await this.client.keys(pattern);
        if (keys.length > 0) {
            await this.client.del(keys);
        }
        return keys.length;
    }
    
    /**
     * Close Redis connection
     */
    async close() {
        await this.client.quit();
        console.log('📦 Redis cache connection closed');
    }
}

module.exports = new RedisCacheManager();
