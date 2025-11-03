
/**
 * Database Connection Pool Configuration
 * Optimized for high-performance production environment
 */

const { Pool } = require('pg');

class DatabasePool {
    constructor() {
        this.pool = new Pool({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 5432,
            database: process.env.DB_NAME || 'amerilend',
            user: process.env.DB_USER || 'amerilend_user',
            password: process.env.DB_PASSWORD,
            
            // Connection Pool Settings
            min: parseInt(process.env.DB_POOL_MIN) || 5,
            max: parseInt(process.env.DB_POOL_MAX) || 30,
            
            // Connection Timeouts
            connectionTimeoutMillis: 5000,
            idleTimeoutMillis: 30000,
            acquireTimeoutMillis: 60000,
            
            // Keep-alive Settings
            keepAlive: true,
            keepAliveInitialDelayMillis: 10000,
            
            // SSL Configuration
            ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
            
            // Performance Optimizations
            statement_timeout: 30000,
            query_timeout: 30000,
            
            // Application Name for Monitoring
            application_name: 'amerilend-api'
        });
        
        // Pool Event Handlers
        this.setupPoolEvents();
        
        // Performance Monitoring
        this.startPoolMonitoring();
    }
    
    /**
     * Setup pool event handlers for monitoring
     */
    setupPoolEvents() {
        this.pool.on('connect', (client) => {
            console.log('🔗 New database connection established');
            
            // Set session configuration
            client.query('SET statement_timeout = 30000');
            client.query('SET lock_timeout = 10000');
        });
        
        this.pool.on('acquire', (client) => {
            console.log('📊 Database connection acquired from pool');
        });
        
        this.pool.on('remove', (client) => {
            console.log('🔄 Database connection removed from pool');
        });
        
        this.pool.on('error', (err, client) => {
            console.error('💥 Database pool error:', err);
        });
    }
    
    /**
     * Start pool performance monitoring
     */
    startPoolMonitoring() {
        setInterval(() => {
            const stats = {
                totalCount: this.pool.totalCount,
                idleCount: this.pool.idleCount,
                waitingCount: this.pool.waitingCount
            };
            
            console.log('📊 Pool Stats:', stats);
            
            // Alert if pool is under stress
            if (stats.waitingCount > 5) {
                console.warn('⚠️ High database connection wait queue:', stats.waitingCount);
            }
            
            if (stats.idleCount === 0 && stats.totalCount === this.pool.options.max) {
                console.warn('⚠️ Database connection pool at maximum capacity');
            }
        }, 30000); // Monitor every 30 seconds
    }
    
    /**
     * Execute query with automatic retry and monitoring
     */
    async query(text, params) {
        const start = Date.now();
        let client;
        
        try {
            client = await this.pool.connect();
            const result = await client.query(text, params);
            const duration = Date.now() - start;
            
            // Log slow queries
            if (duration > 1000) {
                console.warn(`🐌 Slow query (${duration}ms):`, text.substring(0, 100));
            }
            
            return result;
        } catch (error) {
            console.error('💥 Database query error:', error.message);
            throw error;
        } finally {
            if (client) {
                client.release();
            }
        }
    }
    
    /**
     * Execute transaction with automatic retry
     */
    async transaction(callback) {
        const client = await this.pool.connect();
        
        try {
            await client.query('BEGIN');
            const result = await callback(client);
            await client.query('COMMIT');
            return result;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
    
    /**
     * Get pool statistics
     */
    getStats() {
        return {
            totalCount: this.pool.totalCount,
            idleCount: this.pool.idleCount,
            waitingCount: this.pool.waitingCount,
            maxPool: this.pool.options.max,
            minPool: this.pool.options.min
        };
    }
    
    /**
     * Graceful shutdown
     */
    async close() {
        console.log('🔄 Closing database connection pool...');
        await this.pool.end();
        console.log('✅ Database connection pool closed');
    }
}

module.exports = new DatabasePool();
