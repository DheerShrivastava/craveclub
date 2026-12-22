@echo off
cd /d "%~dp0frontend"
node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 43127 --open
if errorlevel 1 pause
