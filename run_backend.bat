@echo off
title FinSage AI - Backend (FastAPI)
echo ===================================================
echo Starting FinSage AI Backend (FastAPI + Ollama)
echo ===================================================
cd /d "%~dp0backend"
call .\venv\Scripts\activate
uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause

