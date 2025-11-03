
// Performance Metrics Collector
const promClient = require('prom-client');

class MetricsCollector {
    constructor() {
        // Create a Registry
        this.register = promClient.register;
        
        // Create custom metrics
        this.httpRequestDuration = new promClient.Histogram({
            name: 'http_request_duration_seconds',
            help: 'Duration of HTTP requests in seconds',
            labelNames: ['method', 'route', 'status_code'],
            buckets: [0.1, 0.5, 1, 2, 5]
        });
        
        this.httpRequestsTotal = new promClient.Counter({
            name: 'http_requests_total',
            help: 'Total number of HTTP requests',
            labelNames: ['method', 'route', 'status_code']
        });
        
        this.activeConnections = new promClient.Gauge({
            name: 'active_connections',
            help: 'Number of active connections'
        });
        
        this.databaseConnections = new promClient.Gauge({
            name: 'database_connections',
            help: 'Number of database connections',
            labelNames: ['state']
        });
        
        this.cacheHitRate = new promClient.Gauge({
            name: 'cache_hit_rate',
            help: 'Cache hit rate percentage'
        });
        
        // Collect default metrics
        promClient.collectDefaultMetrics({ register: this.register });
    }
    
    // Middleware to collect HTTP metrics
    middleware() {
        return (req, res, next) => {
            const start = Date.now();
            
            res.on('finish', () => {
                const duration = (Date.now() - start) / 1000;
                const route = req.route ? req.route.path : req.path;
                
                this.httpRequestDuration
                    .labels(req.method, route, res.statusCode)
                    .observe(duration);
                
                this.httpRequestsTotal
                    .labels(req.method, route, res.statusCode)
                    .inc();
            });
            
            next();
        };
    }
    
    // Get metrics
    getMetrics() {
        return this.register.metrics();
    }
}

module.exports = new MetricsCollector();
