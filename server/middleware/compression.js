
// Express Compression Middleware
const compression = require('compression');
const express = require('express');

// Compression configuration
const compressionConfig = {
    // Compression level (1-9, 9 being maximum compression)
    level: 6,
    
    // Minimum response size to compress (in bytes)
    threshold: 1024,
    
    // Filter function to determine what to compress
    filter: (req, res) => {
        // Don't compress responses with this request header
        if (req.headers['x-no-compression']) {
            return false;
        }
        
        // Use compression filter function
        return compression.filter(req, res);
    },
    
    // Window size for compression (8-15)
    windowBits: 15,
    
    // Memory level (1-9)
    memLevel: 8
};

module.exports = compression(compressionConfig);
