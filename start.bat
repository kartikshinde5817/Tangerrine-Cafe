@echo off
title Tangerrine - ordering
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js is not installed yet.
  echo   Get it from https://nodejs.org  ^(the green LTS button^),
  echo   then reopen this file.
  echo.
  pause
  exit /b
)
node server.js
echo.
echo   The server has stopped. Close this window or run start.bat again.
pause
