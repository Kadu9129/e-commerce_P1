@echo off
title E-commerce - Inicializar Projeto Completo
cls
echo ========================================
echo   E-COMMERCE - INICIALIZAÇÃO COMPLETA
echo ========================================
echo.
echo Este script irá iniciar:
echo   1. API Backend (C# .NET) - Porta 5089
echo   2. Frontend (Angular) - Porta 4200
echo.
echo Pressione qualquer tecla para continuar...
pause > nul

echo.
echo [1/2] Iniciando API Backend...
start "API E-commerce" cmd /k "cd /d %~dp0ecommerc-api && dotnet run"

timeout /t 5 > nul

echo [2/2] Iniciando Frontend Angular...
start "Frontend E-commerce" cmd /k "cd /d %~dp0ecommerc-P1 && npm start"

echo.
echo ========================================
echo   PROJETO INICIADO COM SUCESSO!
echo ========================================
echo.
echo API Backend:   http://localhost:5089/api/v1
echo Frontend:      http://localhost:4200
echo.
echo Aguarde alguns segundos para os serviços iniciarem...
echo.
echo Pressione qualquer tecla para fechar esta janela.
pause > nul
