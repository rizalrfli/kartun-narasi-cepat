@echo off
chcp 65001 >nul
title Pembuat VO Gemini
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0buat_vo.ps1"
echo.
pause
