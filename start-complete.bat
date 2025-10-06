@echo off
title ToolVerse - Complete Website Launcher
color 0A

echo.
echo ========================================
echo   ToolVerse - Complete Website
echo ========================================
echo.
echo [1/3] Installing dependencies...
call npm install

echo.
echo [2/3] Starting backend server...
start "ToolVerse Backend" cmd /k "echo ToolVerse Backend Server && node simple-backend.cjs"

echo.
echo [3/3] Starting frontend server...
timeout /t 3 /nobreak >nul
start "ToolVerse Frontend" cmd /k "echo ToolVerse Frontend Server && npm run dev-only"

echo.
echo ========================================
echo   ToolVerse Website is Starting!
echo ========================================
echo.
echo Backend API: http://localhost:3001
echo Frontend:    http://localhost:5173
echo.
echo The website will open automatically in your browser.
echo Both servers are running in separate windows.
echo.
timeout /t 5 /nobreak >nul
start http://localhost:5173

echo Press any key to exit this launcher...
pause >nul