#!/usr/bin/env powershell
# AmeriLend Project Cleanup Script
# This script removes unnecessary files and dependencies

Write-Host "
╔════════════════════════════════════════════════════════════╗
║  AmeriLend - Project Simplification & Cleanup             ║
║  Preparing for Render Deployment                          ║
╚════════════════════════════════════════════════════════════╝
" -ForegroundColor Cyan

# Backup
Write-Host "`n[1/6] Creating backup..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupPath = "..\Amerilend.backup.$timestamp"
Copy-Item . -Destination $backupPath -Recurse -Force
Write-Host "✓ Backup created at: $backupPath" -ForegroundColor Green

# Remove test files
Write-Host "`n[2/6] Removing test files..." -ForegroundColor Yellow
$testFiles = @(
    "test-*.js",
    "*-test.js",
    "test-*.txt",
    "test-*.pdf",
    "test-*.png"
)

foreach ($pattern in $testFiles) {
    Get-ChildItem -Path . -Filter $pattern -Recurse -File | Remove-Item -Force
}
Write-Host "✓ Test files removed" -ForegroundColor Green

# Remove deployment scripts for other platforms
Write-Host "`n[3/6] Removing old deployment files..." -ForegroundColor Yellow
$deploymentFiles = @(
    "start-*.bat",
    "start-*.ps1",
    "*DEPLOYMENT*.md",
    "*SECURITY*.md",
    "*DOCKER*.md",
    "docker-compose.prod.yml",
    "Dockerfile.prod",
    "ecosystem.config.js"
)

foreach ($pattern in $deploymentFiles) {
    Get-ChildItem -Path . -Filter $pattern -File -ErrorAction SilentlyContinue | Remove-Item -Force
}
Write-Host "✓ Old deployment files removed" -ForegroundColor Green

# Remove unnecessary directories
Write-Host "`n[4/6] Removing unnecessary directories..." -ForegroundColor Yellow
$dirToRemove = @(
    "nginx",
    "docker",
    "automation",
    "testing",
    "examples"
)

foreach ($dir in $dirToRemove) {
    if (Test-Path $dir) {
        Remove-Item -Path $dir -Recurse -Force
        Write-Host "  ✓ Removed $dir" -ForegroundColor Green
    }
}

# Remove node_modules for fresh install
Write-Host "`n[5/6] Preparing for clean dependency install..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Path "node_modules" -Recurse -Force
    Write-Host "  ✓ Removed root node_modules" -ForegroundColor Green
}
if (Test-Path "client\node_modules") {
    Remove-Item -Path "client\node_modules" -Recurse -Force
    Write-Host "  ✓ Removed client node_modules" -ForegroundColor Green
}

# Clean package-lock files
Remove-Item -Path "package-lock.json" -Force -ErrorAction SilentlyContinue
Remove-Item -Path "client\package-lock.json" -Force -ErrorAction SilentlyContinue
Write-Host "  ✓ Cleaned lock files" -ForegroundColor Green

# Summary
Write-Host "`n[6/6] Summary" -ForegroundColor Yellow
$projectSize = (Get-ChildItem -Path . -Recurse | Measure-Object -Property Length -Sum).Sum / 1MB
Write-Host "  Project size: ~$([Math]::Round($projectSize, 2)) MB" -ForegroundColor Green

Write-Host "`n
╔════════════════════════════════════════════════════════════╗
║  ✓ Project Cleanup Complete!                              ║
╚════════════════════════════════════════════════════════════╝

NEXT STEPS:
1. Review and update package.json with simplified dependencies
2. Run: npm install && cd client && npm install
3. Delete unused code files (crypto, Web3, Stripe integrations)
4. Test locally: npm run dev
5. Configure environment variables
6. Deploy to Render

For detailed instructions, see: SIMPLIFIED_SETUP_GUIDE.md
" -ForegroundColor Cyan
