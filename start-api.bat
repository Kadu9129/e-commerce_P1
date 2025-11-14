@echo off
echo ========================================
echo   Iniciando API E-commerce (C#)
echo ========================================
echo.
cd /d "%~dp0ecommerc-api"
echo Rodando na porta 5089...
echo API URL: http://localhost:5089/api/v1
echo.
dotnet run
