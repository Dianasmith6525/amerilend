@echo off
echo Starting AmeriLend Full Stack...
echo.
echo Starting Backend Server...
cd /d "c:\Users\USER\Amerilend"
start "AmeriLend Backend" cmd /k "npm run start:safe"

echo Waiting for backend to initialize...
timeout /t 10 /nobreak

echo Starting React Frontend...
cd /d "c:\Users\USER\Amerilend\client"
start "AmeriLend Frontend" cmd /k "set DANGEROUSLY_DISABLE_HOST_CHECK=true && npm start"

echo.
echo ✅ Both servers are starting...
echo 📱 Frontend: http://localhost:3000
echo 🔧 Backend: http://localhost:5000
echo.
pause