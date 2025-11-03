Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   AMERILEND DEPLOYMENT TO RENDER" -ForegroundColor White
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "STEP 1: PUSH TO GITHUB" -ForegroundColor Yellow
Write-Host "Run these commands:`n" -ForegroundColor Gray
Write-Host "git init" -ForegroundColor White
Write-Host "git add ." -ForegroundColor White
Write-Host "git commit -m 'AmeriLend production ready'" -ForegroundColor White
Write-Host "git remote add origin https://github.com/YOUR-USERNAME/amerilend.git" -ForegroundColor White
Write-Host "git branch -M main" -ForegroundColor White
Write-Host "git push -u origin main`n" -ForegroundColor White

Write-Host "STEP 2: CREATE RENDER ACCOUNT" -ForegroundColor Yellow
Write-Host "Go to: https://render.com and sign up with GitHub`n" -ForegroundColor Gray

Write-Host "STEP 3: DEPLOY BACKEND" -ForegroundColor Yellow
Write-Host "1. Click 'New +' > 'Web Service'" -ForegroundColor Gray
Write-Host "2. Connect your GitHub repo" -ForegroundColor Gray
Write-Host "3. Settings:" -ForegroundColor Gray
Write-Host "   Name: amerilend-api" -ForegroundColor White
Write-Host "   Build: npm install" -ForegroundColor White
Write-Host "   Start: node server/index.js" -ForegroundColor White
Write-Host "   Plan: Free`n" -ForegroundColor White

Write-Host "STEP 4: ADD DATABASE" -ForegroundColor Yellow
Write-Host "1. Click 'New +' > 'PostgreSQL'" -ForegroundColor Gray
Write-Host "2. Name: amerilend-db" -ForegroundColor Gray
Write-Host "3. Copy the Internal Database URL`n" -ForegroundColor Gray

Write-Host "STEP 5: SET ENVIRONMENT VARIABLES" -ForegroundColor Yellow
Write-Host "In your web service, add:" -ForegroundColor Gray
Write-Host "NODE_ENV=production" -ForegroundColor White
Write-Host "DATABASE_URL=[paste from database]" -ForegroundColor White
Write-Host "JWT_SECRET=[random string 32+ chars]" -ForegroundColor White
Write-Host "AUTHORIZE_NET_API_LOGIN_ID=[your key]" -ForegroundColor White
Write-Host "AUTHORIZE_NET_TRANSACTION_KEY=[your key]" -ForegroundColor White
Write-Host "SENDGRID_API_KEY=[your key]" -ForegroundColor White
Write-Host "TWILIO_ACCOUNT_SID=[your sid]" -ForegroundColor White
Write-Host "TWILIO_AUTH_TOKEN=[your token]`n" -ForegroundColor White

Write-Host "STEP 6: DEPLOY FRONTEND" -ForegroundColor Yellow
Write-Host "1. Click 'New +' > 'Static Site'" -ForegroundColor Gray
Write-Host "2. Build: cd client && npm install && npm run build" -ForegroundColor White
Write-Host "3. Publish: client/build" -ForegroundColor White
Write-Host "4. Add env var: REACT_APP_API_URL=[backend URL]`n" -ForegroundColor White

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "DONE! Your site will be live in 10 min" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Opening Render.com..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
Start-Process "https://render.com"
