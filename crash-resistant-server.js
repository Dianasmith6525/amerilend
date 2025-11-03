#!/usr/bin/env node

/**
 * AmeriLend Crash-Resistant Server Manager
 * Prevents crashes with comprehensive error handling, auto-restart, and health monitoring
 */

const { spawn, fork } = require('child_process');
const net = require('net');
const os = require('os');
const fs = require('fs');
const path = require('path');

class CrashResistantServer {
    constructor() {
        this.PORT = process.env.PORT || 5000;
        this.serverProcess = null;
        this.restartCount = 0;
        this.maxRestarts = 5;
        this.isShuttingDown = false;
        this.healthCheckInterval = null;
        this.logFile = path.join(__dirname, 'server-crash-log.txt');
        
        // Bind methods
        this.startServer = this.startServer.bind(this);
        this.restartServer = this.restartServer.bind(this);
        this.healthCheck = this.healthCheck.bind(this);
        this.shutdown = this.shutdown.bind(this);
    }

    log(message, type = 'INFO') {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] [${type}] ${message}\n`;
        
        console.log(`${type === 'ERROR' ? '❌' : type === 'WARN' ? '⚠️' : '✅'} ${message}`);
        
        // Write to log file
        try {
            fs.appendFileSync(this.logFile, logEntry);
        } catch (err) {
            console.error('Failed to write to log file:', err.message);
        }
    }

    async checkPort(port) {
        return new Promise((resolve) => {
            const server = net.createServer();
            
            server.listen(port, () => {
                server.once('close', () => resolve(true));
                server.close();
            });
            
            server.on('error', () => resolve(false));
        });
    }

    async killProcessOnPort(port) {
        return new Promise((resolve) => {
            this.log(`Attempting to clear port ${port}`, 'WARN');
            
            if (os.platform() === 'win32') {
                const cmd = spawn('powershell', [
                    '-Command', 
                    `Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object {$_.Path -like "*Amerilend*"} | Stop-Process -Force`
                ], { stdio: 'pipe' });
                
                cmd.on('close', () => {
                    this.log(`Port ${port} cleanup completed`);
                    resolve();
                });
                
                cmd.on('error', () => {
                    this.log(`Could not automatically clear port ${port}`, 'WARN');
                    resolve();
                });
            } else {
                const cmd = spawn('sh', ['-c', `lsof -ti:${port} | xargs kill -9 2>/dev/null || true`]);
                cmd.on('close', () => resolve());
            }
        });
    }

    async ensurePortAvailable() {
        const isPortFree = await this.checkPort(this.PORT);
        
        if (!isPortFree) {
            this.log(`Port ${this.PORT} is in use, clearing...`, 'WARN');
            await this.killProcessOnPort(this.PORT);
            
            // Wait for cleanup
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            const isNowFree = await this.checkPort(this.PORT);
            if (!isNowFree) {
                this.log(`Unable to clear port ${this.PORT}`, 'ERROR');
                throw new Error(`Port ${this.PORT} is still in use`);
            }
        }
        
        this.log(`Port ${this.PORT} is available`);
    }

    async healthCheck() {
        if (!this.serverProcess || this.isShuttingDown) return;
        
        try {
            const http = require('http');
            const options = {
                hostname: 'localhost',
                port: this.PORT,
                path: '/api/health',
                method: 'GET',
                timeout: 5000
            };
            
            const req = http.request(options, (res) => {
                if (res.statusCode === 200) {
                    // Server is healthy
                    return;
                }
            });
            
            req.on('error', () => {
                this.log('Health check failed - server may be unresponsive', 'WARN');
                if (this.restartCount < this.maxRestarts) {
                    this.restartServer();
                }
            });
            
            req.on('timeout', () => {
                this.log('Health check timeout - restarting server', 'WARN');
                req.destroy();
                if (this.restartCount < this.maxRestarts) {
                    this.restartServer();
                }
            });
            
            req.end();
        } catch (error) {
            this.log(`Health check error: ${error.message}`, 'WARN');
        }
    }

    async startServer() {
        try {
            if (this.isShuttingDown) return;
            
            this.log('🚀 Starting AmeriLend Crash-Resistant Server...');
            
            // Ensure port is available
            await this.ensurePortAvailable();
            
            // Set environment for safer operation
            const env = {
                ...process.env,
                NODE_ENV: process.env.NODE_ENV || 'development',
                CRASH_RESISTANT: 'true',
                PORT: this.PORT
            };
            
            // Start server process with enhanced error handling
            this.serverProcess = fork(path.join(__dirname, 'server', 'index.js'), [], {
                env,
                silent: false,
                stdio: ['pipe', 'pipe', 'pipe', 'ipc']
            });
            
            this.log(`Server process started with PID: ${this.serverProcess.pid}`);
            
            // Handle server process events
            this.serverProcess.on('message', (message) => {
                if (message.type === 'ready') {
                    this.log('✅ Server is ready and accepting connections');
                    this.restartCount = 0; // Reset restart counter on successful start
                    
                    // Start health monitoring
                    if (this.healthCheckInterval) {
                        clearInterval(this.healthCheckInterval);
                    }
                    this.healthCheckInterval = setInterval(this.healthCheck, 30000); // Check every 30 seconds
                }
            });
            
            this.serverProcess.on('error', (error) => {
                this.log(`Server process error: ${error.message}`, 'ERROR');
                if (this.restartCount < this.maxRestarts && !this.isShuttingDown) {
                    this.restartServer();
                }
            });
            
            this.serverProcess.on('exit', (code, signal) => {
                this.log(`Server process exited with code ${code} and signal ${signal}`, 'WARN');
                
                if (this.healthCheckInterval) {
                    clearInterval(this.healthCheckInterval);
                    this.healthCheckInterval = null;
                }
                
                if (!this.isShuttingDown && this.restartCount < this.maxRestarts) {
                    this.log('Attempting automatic restart...', 'INFO');
                    setTimeout(() => this.restartServer(), 5000); // Wait 5 seconds before restart
                } else if (this.restartCount >= this.maxRestarts) {
                    this.log(`Maximum restart attempts (${this.maxRestarts}) reached. Manual intervention required.`, 'ERROR');
                }
            });
            
            // Handle stdout/stderr
            if (this.serverProcess.stdout) {
                this.serverProcess.stdout.on('data', (data) => {
                    process.stdout.write(data);
                });
            }
            
            if (this.serverProcess.stderr) {
                this.serverProcess.stderr.on('data', (data) => {
                    process.stderr.write(data);
                });
            }
            
        } catch (error) {
            this.log(`Failed to start server: ${error.message}`, 'ERROR');
            if (this.restartCount < this.maxRestarts && !this.isShuttingDown) {
                this.restartServer();
            }
        }
    }

    async restartServer() {
        if (this.isShuttingDown) return;
        
        this.restartCount++;
        this.log(`Restarting server (attempt ${this.restartCount}/${this.maxRestarts})...`, 'WARN');
        
        // Stop current process
        if (this.serverProcess && !this.serverProcess.killed) {
            this.serverProcess.kill('SIGTERM');
            
            // Force kill after 10 seconds if it doesn't stop gracefully
            setTimeout(() => {
                if (this.serverProcess && !this.serverProcess.killed) {
                    this.log('Force killing unresponsive server process', 'WARN');
                    this.serverProcess.kill('SIGKILL');
                }
            }, 10000);
        }
        
        // Clear health check
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
            this.healthCheckInterval = null;
        }
        
        // Wait a moment then restart
        setTimeout(() => {
            if (!this.isShuttingDown) {
                this.startServer();
            }
        }, 3000);
    }

    shutdown() {
        this.log('🛑 Shutting down AmeriLend server manager...', 'INFO');
        this.isShuttingDown = true;
        
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
        }
        
        if (this.serverProcess && !this.serverProcess.killed) {
            this.serverProcess.kill('SIGTERM');
            
            setTimeout(() => {
                if (this.serverProcess && !this.serverProcess.killed) {
                    this.serverProcess.kill('SIGKILL');
                }
                process.exit(0);
            }, 5000);
        } else {
            process.exit(0);
        }
    }

    start() {
        // Handle process signals for graceful shutdown
        process.on('SIGINT', this.shutdown);
        process.on('SIGTERM', this.shutdown);
        process.on('SIGBREAK', this.shutdown); // Windows specific
        
        // Handle uncaught exceptions
        process.on('uncaughtException', (error) => {
            this.log(`Uncaught exception in manager: ${error.message}`, 'ERROR');
            // Don't exit - try to keep the manager running
        });
        
        process.on('unhandledRejection', (reason) => {
            this.log(`Unhandled rejection in manager: ${reason}`, 'ERROR');
            // Don't exit - try to keep the manager running
        });
        
        // Start the initial server
        this.startServer();
        
        this.log('💪 Crash-resistant server manager is running');
        this.log(`📊 Health checks every 30 seconds, auto-restart enabled (max ${this.maxRestarts} attempts)`);
        this.log(`📝 Logs are written to: ${this.logFile}`);
        this.log('🔄 Press Ctrl+C to shutdown gracefully');
    }
}

// Create and start the crash-resistant server
if (require.main === module) {
    const serverManager = new CrashResistantServer();
    serverManager.start();
}

module.exports = CrashResistantServer;