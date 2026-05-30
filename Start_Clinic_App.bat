@echo off
title Clinic Management System Server
color 0B
echo ===================================================
echo     Starting Clinic Management System...
echo ===================================================
echo.
echo Please wait while the server starts. 
echo Do not close this window while using the program.
echo.

cd /d "d:\nu.sql\clinic-app"
call npm run dev

pause
