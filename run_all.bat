@echo off
title CareerPilot AI - Dev Launcher
echo Starting CareerPilot AI Backend and Frontend...

start "CareerPilot Backend (8000)" cmd /k "cd /d "%~dp0backend" && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
start "CareerPilot Frontend (5173)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo Both servers are starting in separate windows!
echo Backend API: http://localhost:8000/docs
echo Frontend Web: http://localhost:5173
pause
