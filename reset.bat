@echo off
echo Cleaning and reinstalling...
cd "C:\Users\kcron\Documents\Coding Projects\Spice Tracker\SpiceTracker"

:: Clear all caches
rmdir /s /q node_modules 2>nul
rmdir /s /q .expo 2>nul
del package-lock.json 2>nul

:: Reinstall
call npm install

:: Clear Expo cache
npx expo start --clear

pause
