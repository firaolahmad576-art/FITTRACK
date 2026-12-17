@echo off
setlocal
cd /d "%~dp0"
title FITTRACK - Avvio

echo ========================================
echo              FITTRACK
echo ========================================

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js non trovato. Installa Node.js LTS e riapri questo file.
  pause
  exit /b 1
)

if not exist "node_modules\express\package.json" (
  echo Installazione delle dipendenze del progetto...
  call npm.cmd install
  if errorlevel 1 (
    echo Installazione non riuscita. Controlla la connessione e riprova.
    pause
    exit /b 1
  )
)

if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo Creato il file .env dalle impostazioni di esempio.
)

echo.
echo Avvio FITTRACK su http://localhost:3000
echo Lascia aperta questa finestra mentre usi il sito.
echo Per fermare il server premi CTRL+C.
echo.
call npm.cmd start
if errorlevel 1 pause
endlocal
