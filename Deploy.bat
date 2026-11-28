@echo off
rem Test everything, then deploy to https://smacacademy.github.io/centum (once a day at most).
rem Extra options: --dry (test only), --again (deploy again within 24 hours).
cd /d "%~dp0"
node scripts\release.mjs %*
pause
