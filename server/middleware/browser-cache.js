
/**
 * Browser Caching Middleware
 * Optimized caching headers for different content types
 */

const crypto = require('crypto');
const path = require('path');

class BrowserCacheManager {
    constructor() {
        this.cacheRules = {
            // Static assets with long-term caching
            'static': {
                extensions: ['.css', '.js', '.jpg', '.jpeg', '.png', '.gif', '.svg', '.woff', '.woff2', '.ttf', '.eot'],
                maxAge: 31536000, // 1 year
                immutable: true
            },
            
            // API responses with short-term caching
            'api': {
                paths: ['/api/'],
                maxAge: 300, // 5 minutes
                mustRevalidate: true
            },
            
            // HTML pages with moderate caching
            'pages': {
                extensions: ['.html'],
                maxAge: 3600, // 1 hour
                mustRevalidate: true
            },
            
            // User-specific content (no caching)
            'private': {
                paths: ['/dashboard', '/profile', '/loan-application'],
                noCache: true
            }
        };
    }
    
    /**
     * Express middleware for browser caching
     */
    middleware() {
        return (req, res, next) => {
            const url = req.url;
            const ext = path.extname(url);
            
            // Apply caching rules
            this.applyCacheRules(req, res, url, ext);
            
            next();
        };
    }
    
    /**
     * Apply appropriate cache rules
     */
    applyCacheRules(req, res, url, ext) {
        // Check for private content
        if (this.isPrivateContent(url)) {
            this.setPrivateCache(res);
            return;
        }
        
        // Check for static assets
        if (this.isStaticAsset(ext)) {
            this.setStaticCache(res);
            return;
        }
        
        // Check for API endpoints
        if (this.isApiEndpoint(url)) {
            this.setApiCache(res);
            return;
        }
        
        // Default to page caching
        this.setPageCache(res);
    }
    
    /**
     * Check if content is private/user-specific
     */
    isPrivateContent(url) {
        return this.cacheRules.private.paths.some(path => url.startsWith(path));
    }
    
    /**
     * Check if file is a static asset
     */
    isStaticAsset(ext) {
        return this.cacheRules.static.extensions.includes(ext);
    }
    
    /**
     * Check if URL is an API endpoint
     */
    isApiEndpoint(url) {
        return this.cacheRules.api.paths.some(path => url.startsWith(path));
    }
    
    /**
     * Set private cache headers (no caching)
     */
    setPrivateCache(res) {
        res.set({
            'Cache-Control': 'private, no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        });
    }
    
    /**
     * Set static asset cache headers
     */
    setStaticCache(res) {
        const { maxAge, immutable } = this.cacheRules.static;
        const cacheControl = `public, max-age=${maxAge}${immutable ? ', immutable' : ''}`;
        
        res.set({
            'Cache-Control': cacheControl,
            'Expires': new Date(Date.now() + maxAge * 1000).toUTCString()
        });
    }
    
    /**
     * Set API cache headers
     */
    setApiCache(res) {
        const { maxAge, mustRevalidate } = this.cacheRules.api;
        const cacheControl = `public, max-age=${maxAge}${mustRevalidate ? ', must-revalidate' : ''}`;
        
        res.set({
            'Cache-Control': cacheControl,
            'Vary': 'Accept, Authorization'
        });
    }
    
    /**
     * Set page cache headers
     */
    setPageCache(res) {
        const { maxAge, mustRevalidate } = this.cacheRules.pages;
        const cacheControl = `public, max-age=${maxAge}${mustRevalidate ? ', must-revalidate' : ''}`;
        
        res.set({
            'Cache-Control': cacheControl,
            'Vary': 'Accept-Encoding, Accept'
        });
    }
    
    /**
     * Generate content hash for ETags
     */
    generateETag(content) {
        return `"${crypto.createHash('md5').update(content).digest('hex')}"`;
    }
    
    /**
     * Set conditional headers
     */
    setConditionalHeaders(res, content, lastModified) {
        if (content) {
            res.set('ETag', this.generateETag(content));
        }
        
        if (lastModified) {
            res.set('Last-Modified', lastModified.toUTCString());
        }
    }
    
    /**
     * Check if content is fresh (304 Not Modified)
     */
    isFresh(req, etag, lastModified) {
        const ifNoneMatch = req.get('If-None-Match');
        const ifModifiedSince = req.get('If-Modified-Since');
        
        if (ifNoneMatch && ifNoneMatch === etag) {
            return true;
        }
        
        if (ifModifiedSince && lastModified) {
            const modifiedTime = new Date(lastModified).getTime();
            const sinceTime = new Date(ifModifiedSince).getTime();
            return modifiedTime <= sinceTime;
        }
        
        return false;
    }
}

module.exports = new BrowserCacheManager();
