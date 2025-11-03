
/**
 * CDN Configuration for Global Content Delivery
 * Optimized for fast worldwide content distribution
 */

const cdnConfig = {
    // CloudFlare CDN Configuration
    cloudflare: {
        enabled: true,
        zoneId: process.env.CLOUDFLARE_ZONE_ID,
        apiToken: process.env.CLOUDFLARE_API_TOKEN,
        
        // Cache settings
        cacheSettings: {
            browser: {
                'static-assets': '1y',        // CSS, JS, Images
                'api-responses': '5m',        // API data
                'html-pages': '1h',          // HTML pages
                'user-content': '1d'         // User uploads
            },
            edge: {
                'static-assets': '30d',
                'api-responses': '1m',
                'html-pages': '4h',
                'user-content': '7d'
            }
        },
        
        // Security settings
        security: {
            ssl: 'strict',
            minTlsVersion: '1.2',
            hsts: true,
            waf: true,
            ddosProtection: true,
            rateLimiting: {
                api: '100/minute',
                website: '300/minute'
            }
        },
        
        // Performance optimizations
        optimizations: {
            minification: {
                html: true,
                css: true,
                js: true
            },
            compression: {
                gzip: true,
                brotli: true
            },
            imageOptimization: true,
            http2: true,
            earlyHints: true
        }
    },
    
    // AWS CloudFront Configuration (alternative)
    cloudfront: {
        enabled: false,
        distributionId: process.env.CLOUDFRONT_DISTRIBUTION_ID,
        
        behaviors: [
            {
                pathPattern: '/static/*',
                cachePolicyId: 'static-assets',
                ttl: 31536000 // 1 year
            },
            {
                pathPattern: '/api/*',
                cachePolicyId: 'api-responses',
                ttl: 300 // 5 minutes
            },
            {
                pathPattern: '/*',
                cachePolicyId: 'dynamic-content',
                ttl: 3600 // 1 hour
            }
        ]
    }
};

/**
 * CDN Cache Management
 */
class CDNManager {
    constructor() {
        this.config = cdnConfig;
    }
    
    /**
     * Purge CDN cache
     */
    async purgeCache(urls = []) {
        if (this.config.cloudflare.enabled) {
            return await this.purgeCloudflareCache(urls);
        }
        
        if (this.config.cloudfront.enabled) {
            return await this.purgeCloudfrontCache(urls);
        }
    }
    
    /**
     * Purge Cloudflare cache
     */
    async purgeCloudflareCache(urls) {
        const { zoneId, apiToken } = this.config.cloudflare;
        
        const response = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                files: urls.length > 0 ? urls : undefined,
                purge_everything: urls.length === 0
            })
        });
        
        return await response.json();
    }
    
    /**
     * Set cache headers for responses
     */
    setCacheHeaders(res, contentType, isUserSpecific = false) {
        const settings = this.config.cloudflare.cacheSettings;
        
        if (isUserSpecific) {
            // Don't cache user-specific content
            res.set({
                'Cache-Control': 'private, no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0'
            });
            return;
        }
        
        let cacheControl;
        if (contentType.includes('text/css') || contentType.includes('application/javascript') || contentType.includes('image/')) {
            cacheControl = `public, max-age=${this.parseTTL(settings.browser['static-assets'])}, s-maxage=${this.parseTTL(settings.edge['static-assets'])}`;
        } else if (contentType.includes('application/json')) {
            cacheControl = `public, max-age=${this.parseTTL(settings.browser['api-responses'])}, s-maxage=${this.parseTTL(settings.edge['api-responses'])}`;
        } else if (contentType.includes('text/html')) {
            cacheControl = `public, max-age=${this.parseTTL(settings.browser['html-pages'])}, s-maxage=${this.parseTTL(settings.edge['html-pages'])}`;
        } else {
            cacheControl = `public, max-age=${this.parseTTL(settings.browser['user-content'])}, s-maxage=${this.parseTTL(settings.edge['user-content'])}`;
        }
        
        res.set({
            'Cache-Control': cacheControl,
            'Vary': 'Accept-Encoding',
            'ETag': this.generateETag(res.body || '')
        });
    }
    
    /**
     * Parse TTL strings to seconds
     */
    parseTTL(ttl) {
        const units = { s: 1, m: 60, h: 3600, d: 86400, y: 31536000 };
        const match = ttl.match(/^(\d+)([smhdy])$/);
        return match ? parseInt(match[1]) * units[match[2]] : 3600;
    }
    
    /**
     * Generate ETag for content
     */
    generateETag(content) {
        const crypto = require('crypto');
        return crypto.createHash('md5').update(content).digest('hex');
    }
}

module.exports = { cdnConfig, CDNManager: new CDNManager() };
