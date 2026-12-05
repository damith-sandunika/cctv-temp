@echo off
setlocal
title Lumina Backend Server

echo ============================================================
echo   Lumina Spring Boot Backend Runner
echo   Java 17 + Spring Boot 3.4.3
echo ============================================================
echo.

if defined JAVA_HOME if exist "%JAVA_HOME%\bin\java.exe" goto :java_ok
if exist "C:\Program Files\Java\jdk-17\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-17"
    goto :java_ok
)
if exist "C:\Program Files\Java\jdk-17.0.12\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-17.0.12"
    goto :java_ok
)
for /d %%D in ("C:\Program Files\Java\jdk-17*") do (
    if exist "%%~fD\bin\java.exe" (
        set "JAVA_HOME=%%~fD"
        goto :java_ok
    )
)
where java >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Java 17 JDK not found. Please install JDK 17 or set JAVA_HOME.
    pause
    exit /b 1
)
goto :java_ready

:java_ok
set "PATH=%JAVA_HOME%\bin;%PATH%"

:java_ready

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
