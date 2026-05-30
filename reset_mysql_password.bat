@echo off
echo ================================================
echo    MySQL Root Password Reset Tool
echo ================================================
echo.

REM Check for admin rights
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: This script MUST be run as Administrator!
    echo.
    echo Right-click on this file and choose "Run as administrator"
    echo.
    pause
    exit /b 1
)

echo [Step 1/5] Stopping MySQL57 service...
net stop MySQL57
timeout /t 3 /nobreak >nul
echo Done.
echo.

echo [Step 2/5] Starting MySQL in safe mode (skip-grant-tables)...
start /B "" "C:\Program Files (x86)\MySQL\MySQL Server 5.7\bin\mysqld.exe" --skip-grant-tables --shared-memory
timeout /t 5 /nobreak >nul
echo Done.
echo.

echo [Step 3/5] Resetting root password to empty...
"C:\Program Files (x86)\MySQL\MySQL Server 5.7\bin\mysql.exe" -u root -e "FLUSH PRIVILEGES; ALTER USER 'root'@'localhost' IDENTIFIED BY '';" 2>&1
if %errorlevel% neq 0 (
    echo.
    echo Trying alternative method...
    "C:\Program Files (x86)\MySQL\MySQL Server 5.7\bin\mysql.exe" -u root -e "FLUSH PRIVILEGES; SET PASSWORD FOR 'root'@'localhost' = '';" 2>&1
)
echo Done.
echo.

echo [Step 4/5] Stopping safe-mode MySQL...
taskkill /f /im mysqld.exe >nul 2>&1
timeout /t 3 /nobreak >nul
echo Done.
echo.

echo [Step 5/5] Starting MySQL57 service normally...
net start MySQL57
echo.

echo ================================================
echo    DONE! Root password is now EMPTY.
echo    Your clinic app should work now!
echo    Run: npm run dev
echo ================================================
echo.
pause
