# Lumina PostgreSQL Database Setup Script (PowerShell)
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Lumina CCTV Portal - PostgreSQL Database Setup" -ForegroundColor Cyan
Write-Host "  University of Moratuwa - Level 2 Software Project" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

$psqlPath = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
if (-not (Test-Path $psqlPath)) {
    $found = Get-Command psql -ErrorAction SilentlyContinue
    if ($found) {
        $psqlPath = $found.Source
    } else {
        Write-Host "[ERROR] PostgreSQL psql tool not found!" -ForegroundColor Red
        Write-Host "Please ensure PostgreSQL 17 is installed."
        exit 1
    }
}

$pgUser = Read-Host "Enter PostgreSQL superuser [Default: postgres]"
if ([string]::IsNullOrWhiteSpace($pgUser)) { $pgUser = "postgres" }

Write-Host "`n[1/2] Ensuring database 'lumina_db' exists..." -ForegroundColor Yellow
& $psqlPath -U $pgUser -c "CREATE DATABASE lumina_db;" 2>$null

Write-Host "`n[2/2] Importing tables and seeding data into 'lumina_db'..." -ForegroundColor Yellow
$sqlFile = Join-Path $PSScriptRoot "backend\database\schema_and_data.sql"
& $psqlPath -U $pgUser -d lumina_db -f $sqlFile

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n============================================================" -ForegroundColor Green
    Write-Host "  SUCCESS! Database lumina_db created and populated!" -ForegroundColor Green
    Write-Host "============================================================" -ForegroundColor Green
    Write-Host "`nSeed Accounts:"
    Write-Host "  - Admin (You)   : admin / admin123"
    Write-Host "  - Dispatch      : dispatch / staff123"
    Write-Host "  - Inventory     : inventory / staff123"
    Write-Host "  - Field Tech    : technician / tech123"
    Write-Host "  - Super Admin   : superadmin / superadmin123"
    Write-Host "  - Client        : client / client123`n"
}
