@echo off
REM ========================================
REM Quick WinSCP Upload Script
REM ========================================

echo ========================================
echo DEPLOYMENT TO PRODUCTION SERVER
echo ========================================
echo.
echo Server: 192.168.7.200
echo User: sijobtek
echo.
echo Files yang akan di-upload:
echo - src/utils/logParsers.ts (DNS/NTP \u0026 IP Fix)
echo - src/utils/pdfExport2.ts
echo - src/pages/api/users/upload-photo.ts
echo - src/components/SerialReader.tsx
echo - src/components/DeviceListProduction.tsx
echo - src/pages/dashboard/engineer.tsx
echo - src/pages/api/logs.ts
echo - src/components/MaintenanceScheduler.tsx
echo - src/pages/api/auth/login.ts
echo - deploy-production.sh
echo.
echo ========================================
echo.

REM Check if WinSCP is installed
where winscp.com >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: WinSCP command line not found!
    echo Please install WinSCP or use WinSCP GUI manually.
    echo.
    echo Refer to: PANDUAN_DEPLOYMENT.md
    pause
    exit /b 1
)

echo WinSCP found! Starting upload...
echo.

REM Create WinSCP script
echo option batch abort > winscp_script.tmp
echo option confirm off >> winscp_script.tmp
echo open sftp://sijobtek:adm5wira@192.168.7.200 >> winscp_script.tmp
echo cd /home/sijobtek/juniper-maintenance >> winscp_script.tmp
echo lcd d:\juniper-maintenance >> winscp_script.tmp
echo put src/utils/logParsers.ts src/utils/ >> winscp_script.tmp
echo put src/utils/pdfExport2.ts src/utils/ >> winscp_script.tmp
echo put src/pages/api/users/upload-photo.ts src/pages/api/users/ >> winscp_script.tmp
echo put src/components/SerialReader.tsx src/components/ >> winscp_script.tmp
echo put src/components/DeviceListProduction.tsx src/components/ >> winscp_script.tmp
echo put src/pages/dashboard/engineer.tsx src/pages/dashboard/ >> winscp_script.tmp
echo put src/pages/api/logs.ts src/pages/api/ >> winscp_script.tmp
echo put src/components/MaintenanceScheduler.tsx src/components/ >> winscp_script.tmp
echo put src/pages/api/auth/login.ts src/pages/api/auth/ >> winscp_script.tmp
echo put deploy-production.sh . >> winscp_script.tmp
echo exit >> winscp_script.tmp

REM Run WinSCP
winscp.com /script=winscp_script.tmp

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Upload SUCCESSFUL!
    echo ========================================
    echo.
    echo Next steps:
    echo 1. SSH to server: ssh sijobtek@192.168.7.200
    echo 2. Run: cd ~/juniper-maintenance
    echo 3. Run: chmod +x deploy-production.sh
    echo 4. Run: ./deploy-production.sh
    echo.
) else (
    echo.
    echo ========================================
    echo Upload FAILED!
    echo ========================================
    echo.
    echo Please upload manually using WinSCP GUI.
    echo Refer to: PANDUAN_DEPLOYMENT.md
    echo.
)

REM Cleanup
del winscp_script.tmp

pause
