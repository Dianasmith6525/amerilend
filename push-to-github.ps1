# Run this AFTER creating your GitHub repository
# Replace YOUR-USERNAME with your actual GitHub username

Write-Host "`n🚀 PUSHING TO GITHUB" -ForegroundColor Cyan
Write-Host "===================`n" -ForegroundColor Cyan

# Get username from user
$username = Read-Host "Enter your GitHub username"

if (-not $username) {
    Write-Host "❌ Username is required!" -ForegroundColor Red
    exit 1
}

Write-Host "`nConnecting to GitHub repository..." -ForegroundColor Yellow

# Add remote
git remote remove origin 2>$null
git remote add origin "https://github.com/$username/amerilend.git"

Write-Host "✅ Remote added: https://github.com/$username/amerilend.git" -ForegroundColor Green

# Rename branch to main
Write-Host "`nRenaming branch to 'main'..." -ForegroundColor Yellow
git branch -M main

# Push to GitHub
Write-Host "`nPushing to GitHub..." -ForegroundColor Yellow
Write-Host "(You may be prompted for GitHub credentials)`n" -ForegroundColor Gray

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ SUCCESS! Your code is on GitHub!" -ForegroundColor Green
    Write-Host "`n📍 Repository URL:" -ForegroundColor Cyan
    Write-Host "   https://github.com/$username/amerilend`n" -ForegroundColor White
    
    Write-Host "🎯 NEXT STEP: Deploy to Render" -ForegroundColor Cyan
    Write-Host "================================" -ForegroundColor Cyan
    Write-Host "1. Go to: https://render.com" -ForegroundColor White
    Write-Host "2. Sign up with GitHub" -ForegroundColor White
    Write-Host "3. Click 'New +' > 'Web Service'" -ForegroundColor White
    Write-Host "4. Connect your 'amerilend' repository" -ForegroundColor White
    Write-Host "5. Follow the DEPLOY.ps1 instructions`n" -ForegroundColor White
    
    Start-Sleep -Seconds 2
    Write-Host "Opening your GitHub repository..." -ForegroundColor Yellow
    Start-Process "https://github.com/$username/amerilend"
} else {
    Write-Host "`n❌ Push failed!" -ForegroundColor Red
    Write-Host "`nCommon issues:" -ForegroundColor Yellow
    Write-Host "  • Make sure you created the repository on GitHub" -ForegroundColor Gray
    Write-Host "  • Check your GitHub username is correct" -ForegroundColor Gray
    Write-Host "  • You may need to authenticate with GitHub" -ForegroundColor Gray
    Write-Host "`nTry running: gh auth login" -ForegroundColor White
}
