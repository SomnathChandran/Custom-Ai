@echo off
title FinSage AI Launcher
echo ========================================================
echo Launching FinSage AI (Backend + Frontend)
echo ========================================================
start "FinSage Backend" "%~dp0run_backend.bat"
timeout /t 2 /nobreak >nul
start "FinSage Frontend" "%~dp0run_frontend.bat"
echo.
echo Both servers are launching!
echo Frontend will be at: http://localhost:5173
echo Backend API will be at: http://localhost:8000
echo.
pause

