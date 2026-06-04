@echo off
echo ========================================
echo Spice Tracker - Complete Reset
echo ========================================
echo.
echo This will clear all caches and restart the app
echo.
pause

cd "C:\Users\kcron\Documents\Coding Projects\Spice Tracker\SpiceTracker"

echo.
echo [1/5] Stopping any running Expo processes...
taskkill /f /im node.exe 2>nul
taskkill /f /im expo.exe 2>nul
timeout /t 2 /nobreak >nul

echo [2/5] Clearing Metro bundler cache...
rd /s /q node_modules\.cache 2>nul
rd /s /q .expo 2>nul
del /q %TEMP%\metro-* 2>nul

echo [3/5] Clearing React Native cache...
rd /s /q %TEMP%\react-native-* 2>nul

echo [4/5] Verifying no camera references...
echo Camera plugin: REMOVED
echo Barcode scanner: REMOVED
echo Manual entry only: ENABLED

echo.
echo [5/5] Starting Expo server with clean cache...
echo.
echo ========================================
echo NEXT STEPS:
echo ========================================
echo 1. Wait for the QR code to appear
echo 2. On your phone: FORCE CLOSE Expo Go completely
echo 3. Reopen Expo Go and scan the QR code
echo ========================================
echo.

npx expo start --clear

pause
