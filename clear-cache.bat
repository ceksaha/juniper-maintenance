@echo off
echo ========================================
echo   QUICK FIX: Clear Cache & Restart
echo ========================================
echo.

echo [1/4] Stopping dev server...
taskkill /F /IM node.exe 2>nul
timeout /t 2 >nul

echo [2/4] Clearing Next.js cache...
if exist .next (
    rmdir /s /q .next
    echo     ✓ Cache cleared
) else (
    echo     ✓ No cache to clear
)

echo [3/4] Clearing node_modules cache...
if exist node_modules\.cache (
    rmdir /s /q node_modules\.cache
    echo     ✓ Module cache cleared
) else (
    echo     ✓ No module cache
)

echo [4/4] Ready to restart!
echo.
echo ========================================
echo   NEXT STEPS:
echo ========================================
echo 1. Run: npm run dev
echo 2. Open browser: http://localhost:3000
echo 3. Press: Ctrl + Shift + R (hard refresh)
echo 4. Login as engineer
echo 5. Check device list
echo ========================================
echo.
pause
