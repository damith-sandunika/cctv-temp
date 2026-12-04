@echo off
setlocal enabledelayedexpansion
title Lumina Database Setup

echo ============================================================
echo   Lumina CCTV Portal - PostgreSQL Database Setup
echo   University of Moratuwa - Level 2 Software Project
echo ============================================================
echo.

set PSQL_BIN="C:\Program Files\PostgreSQL\17\bin\psql.exe"

if not exist %PSQL_BIN% (
    where psql >nul 2>nul
    if %ERRORLEVEL% EQU 0 (
        set PSQL_BIN=psql
    ) else (
        echo [ERROR] PostgreSQL 17 was not found at "C:\Program Files\PostgreSQL\17\bin\psql.exe"
        echo Please ensure PostgreSQL is installed.
        pause
        exit /b 1
    )
)

echo [1/3] Checking PostgreSQL service...
echo Please ensure your PostgreSQL service is running (Start -> Services -> postgresql-x64-17 -> Start)
echo.

set PGUSER=postgres
set /p PGUSER="Enter PostgreSQL username [Default: postgres]: "
if "%PGUSER%"=="" set PGUSER=postgres

echo.
echo [2/3] Creating database lumina_db (if not exists)...
%PSQL_BIN% -U %PGUSER% -c "CREATE DATABASE lumina_db;" 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Note: Database lumina_db already exists or password required. Continuing...
)

echo.
echo [3/3] Importing schema, tables and initial seed data into lumina_db...
%PSQL_BIN% -U %PGUSER% -d lumina_db -f "%~dp0backend\database\schema_and_data.sql"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================================
    echo   SUCCESS! Database lumina_db is ready!
    echo ============================================================
    echo.
    echo Default Seed Accounts:
    echo   - Admin (You)   : admin / admin123
    echo   - Dispatch      : dispatch / staff123
    echo   - Inventory     : inventory / staff123
    echo   - Field Tech    : technician / tech123
    echo   - Super Admin   : superadmin / superadmin123
    echo   - Client        : client / client123
    echo.
) else (
    echo.
    echo [NOTICE] If prompted for password, enter your PostgreSQL master password.
)

pause
