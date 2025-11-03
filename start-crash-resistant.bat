@echo off
echo Starting AmeriLend Crash-Resistant Server...
echo.
echo This will start your server with:
echo - Auto-restart on crashes
echo - Health monitoring
echo - Port conflict resolution
echo - Graceful shutdown handling
echo.

cd /d "%~dp0"
npm run start:crash-resistant

pause