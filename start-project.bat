@echo off
echo ===================================================
echo Starting Attendance Management System...
echo ===================================================

echo Launching Backend Server on Port 5000...
start cmd /k "title Attendance Backend && cd backend && npm run dev"

echo Launching Frontend Client on Port 5173...
start cmd /k "title Attendance Frontend && cd frontend && npm run dev"

echo ===================================================
echo Servers are launching in separate windows!
echo - API Server: http://localhost:5000/api/health
echo - Web Client: http://localhost:5173
echo ===================================================
pause
