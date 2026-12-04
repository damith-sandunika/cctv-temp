@echo off
setlocal
title Lumina Backend Server

echo ============================================================
echo   Lumina Spring Boot Backend Runner
echo   Java 17 + Spring Boot 3.4.3
echo ============================================================
echo.

set JAVA_HOME=C:\Program Files\Java\jdk-17.0.12
set PATH=%JAVA_HOME%\bin;%PATH%

echo Select Database Mode:
echo   [1] PostgreSQL Database (Default - requires PostgreSQL running on port 5432)
echo   [2] In-Memory H2 Database (Instant Zero-Setup mode - no PostgreSQL required)
echo.
set /p DB_CHOICE="Enter choice [1 or 2, Default: 1]: "

cd "%~dp0backend"

if "%DB_CHOICE%"=="2" (
    echo.
    echo Starting Spring Boot with In-Memory H2 Database (Profile: dev)...
    echo H2 Web Console will be available at: http://localhost:8080/h2-console
    echo.
    call mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev
) else (
    echo.
    echo Starting Spring Boot with PostgreSQL (Database: lumina_db)...
    echo API Endpoints will be available at: http://localhost:8080/api/...
    echo.
    call mvnw.cmd spring-boot:run
)

pause
