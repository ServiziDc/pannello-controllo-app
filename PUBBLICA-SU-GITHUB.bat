@echo off
chcp 65001 >nul
title Pubblica Controllo App su GitHub
cd /d "%~dp0"

echo.
echo ================================================
echo   PUBBLICAZIONE - Controllo App Gama Service
echo ================================================
echo.

if not exist ".git" (
    echo Prima pubblicazione: inizializzo il repository...
    git init
    git branch -M main
    git remote add origin https://github.com/ServiziDc/pannello-controllo-app.git
)

git add -A
set /p MSG="Descrizione della modifica (invio = aggiornamento): "
if "%MSG%"=="" set MSG=aggiornamento
git commit -m "%MSG%"
git push -u origin main --force

echo.
echo ================================================
echo   FATTO. Il pannello e' online tra 1-2 minuti:
echo   https://servizidc.github.io/pannello-controllo-app/
echo ================================================
echo.
pause
