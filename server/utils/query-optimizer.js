
/**
 * Database Query Optimization Utilities
 * Advanced query optimization and caching strategies
 */

class QueryOptimizer {
    constructor() {
        this.queryCache = new Map();
        this.performanceMetrics = new Map();
        this.slowQueryThreshold = 1000; // 1 second
    }
    
    /**
     * Optimized pagination query
     */
    buildPaginationQuery(baseQuery, page = 1, limit = 10, orderBy = 'created_at', orderDirection = 'DESC') {
        const offset = (page - 1) * limit;
        
        return `
            WITH counted AS (${baseQuery}),
            paginated AS (
                SELECT *, COUNT(*) OVER() as total_count
                FROM counted
                ORDER BY ${orderBy} ${orderDirection}
                LIMIT ${limit} OFFSET ${offset}
            )
            SELECT * FROM paginated
        `;
    }
    
    /**
     * Optimized loan search query
     */
    buildLoanSearchQuery(filters = {}) {
        let whereClause = 'WHERE 1=1';
        const params = [];
        let paramIndex = 1;
        
        if (filters.userId) {
            whereClause += ` AND user_id = $${paramIndex++}`;
            params.push(filters.userId);
        }
        
        if (filters.status) {
            whereClause += ` AND status = $${paramIndex++}`;
            params.push(filters.status);
        }
        
        if (filters.minAmount) {
            whereClause += ` AND loan_amount >= $${paramIndex++}`;
            params.push(filters.minAmount);
        }
        
        if (filters.maxAmount) {
            whereClause += ` AND loan_amount <= $${paramIndex++}`;
            params.push(filters.maxAmount);
        }
        
        if (filters.dateFrom) {
            whereClause += ` AND created_at >= $${paramIndex++}`;
            params.push(filters.dateFrom);
        }
        
        if (filters.dateTo) {
            whereClause += ` AND created_at <= $${paramIndex++}`;
            params.push(filters.dateTo);
        }
        
        if (filters.searchTerm) {
            whereClause += ` AND (
                purpose ILIKE $${paramIndex++} OR 
                notes ILIKE $${paramIndex} OR
                to_tsvector('english', purpose || ' ' || COALESCE(notes, '')) @@ plainto_tsquery('english', $${paramIndex})
            )`;
            params.push(`%${filters.searchTerm}%`, `%${filters.searchTerm}%`, filters.searchTerm);
            paramIndex += 3;
        }
        
        const baseQuery = `
            SELECT 
                la.*,
                u.first_name,
                u.last_name,
                u.email,
                COUNT(d.id) as document_count,
                COUNT(p.id) as payment_count
            FROM loan_applications la
            JOIN users u ON la.user_id = u.id
            LEFT JOIN documents d ON la.id = d.loan_application_id
            LEFT JOIN payments p ON la.id = p.loan_id
            ${whereClause}
            GROUP BY la.id, u.id
        `;
        
        return { query: baseQuery, params };
    }
    
    /**
     * Optimized dashboard analytics query
     */
    buildDashboardQuery(timeframe = '30 days') {
        return `
            WITH loan_metrics AS (
                SELECT 
                    COUNT(*) as total_loans,
                    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_loans,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_loans,
                    SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_loans,
                    AVG(loan_amount) as avg_loan_amount,
                    SUM(loan_amount) as total_loan_value
                FROM loan_applications 
                WHERE created_at >= NOW() - INTERVAL '${timeframe}'
            ),
            user_metrics AS (
                SELECT 
                    COUNT(*) as new_users,
                    COUNT(CASE WHEN last_login_at >= NOW() - INTERVAL '7 days' THEN 1 END) as active_users
                FROM users 
                WHERE created_at >= NOW() - INTERVAL '${timeframe}'
            ),
            payment_metrics AS (
                SELECT 
                    COUNT(*) as total_payments,
                    SUM(amount) as total_payment_amount,
                    AVG(amount) as avg_payment_amount
                FROM payments 
                WHERE created_at >= NOW() - INTERVAL '${timeframe}'
            )
            SELECT 
                lm.*,
                um.new_users,
                um.active_users,
                pm.total_payments,
                pm.total_payment_amount,
                pm.avg_payment_amount
            FROM loan_metrics lm
            CROSS JOIN user_metrics um
            CROSS JOIN payment_metrics pm
        `;
    }
    
    /**
     * Cache frequently used queries
     */
    async cacheQuery(key, queryFn, ttl = 300000) { // 5 minutes default
        const cached = this.queryCache.get(key);
        
        if (cached && Date.now() - cached.timestamp < ttl) {
            return cached.data;
        }
        
        const result = await queryFn();
        this.queryCache.set(key, {
            data: result,
            timestamp: Date.now()
        });
        
        return result;
    }
    
    /**
     * Monitor query performance
     */
    logQueryPerformance(query, duration, rowCount = 0) {
        if (duration > this.slowQueryThreshold) {
            console.warn(`🐌 Slow Query (${duration}ms, ${rowCount} rows):`, query.substring(0, 100));
            
            // Store metrics for analysis
            const key = this.getQuerySignature(query);
            const existing = this.performanceMetrics.get(key) || { count: 0, totalTime: 0, maxTime: 0 };
            
            this.performanceMetrics.set(key, {
                count: existing.count + 1,
                totalTime: existing.totalTime + duration,
                maxTime: Math.max(existing.maxTime, duration),
                avgTime: (existing.totalTime + duration) / (existing.count + 1),
                lastSeen: new Date().toISOString()
            });
        }
    }
    
    /**
     * Get query signature for performance tracking
     */
    getQuerySignature(query) {
        return query
            .replace(/\s+/g, ' ')
            .replace(/\$\d+/g, '?')
            .substring(0, 100);
    }
    
    /**
     * Get performance report
     */
    getPerformanceReport() {
        const report = Array.from(this.performanceMetrics.entries())
            .map(([query, metrics]) => ({
                query,
                ...metrics
            }))
            .sort((a, b) => b.avgTime - a.avgTime);
            
        return {
            slowQueries: report.filter(q => q.avgTime > this.slowQueryThreshold),
            totalQueries: report.length,
            cacheHitRate: this.calculateCacheHitRate()
        };
    }
    
    /**
     * Calculate cache hit rate
     */
    calculateCacheHitRate() {
        // Implementation would track cache hits vs misses
        return 0; // Placeholder
    }
}

module.exports = new QueryOptimizer();
