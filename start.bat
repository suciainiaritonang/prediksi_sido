@echo off
echo ========================================
echo   SIDO LSTM Dashboard - Startup Script
echo ========================================
echo.

set "PY=C:\Users\asus\AppData\Local\Programs\Python\Python312\python.exe"
set "NODE=C:\Program Files\nodejs"

echo [1/2] Starting Python backend (FastAPI)...
start "SIDO Backend" cmd /k "cd /d D:\prediksi_sido\backend && "%PY%" -m uvicorn app.main:app --reload --port 8000"
timeout /t 3 /nobreak >nul

echo [2/2] Starting React frontend (Vite)...
start "SIDO Frontend" cmd /k "set PATH=%NODE%;%PATH% && cd /d D:\prediksi_sido\frontend && "%NODE%\npm.cmd" run dev"

echo.
echo Both servers starting...
echo  - Backend API : http://localhost:8000
echo  - Frontend    : http://localhost:5173
echo  - API Docs    : http://localhost:8000/docs
echo.
timeout /t 6 /nobreak >nul
start http://localhost:5173
