# JAN SETU - PowerShell Launcher
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "   JAN SETU - AI-POWERED PUBLIC SERVICE NAVIGATOR" -ForegroundColor Yellow
Write-Host "   'One conversation. Every service. Guided completion.'" -ForegroundColor White
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Detect Python
$pyCmd = if (Get-Command py -ErrorAction SilentlyContinue) { "py" } elseif (Get-Command python -ErrorAction SilentlyContinue) { "python" } else { $null }

if (-not $pyCmd) {
    Write-Host "[ERROR] Python was not found on your system PATH." -ForegroundColor Red
    pause
    exit 1
}

# Detect NPM
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js / npm was not found on your system PATH." -ForegroundColor Red
    pause
    exit 1
}

Write-Host "[1/3] Launching FastAPI Backend on http://localhost:8000..." -ForegroundColor Green
Start-Process -FilePath "cmd.exe" -ArgumentList "/k cd /d `"$rootDir\backend`" && $pyCmd -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

Write-Host "[2/3] Launching React + Vite Frontend on http://localhost:5173..." -ForegroundColor Green
Start-Process -FilePath "cmd.exe" -ArgumentList "/k cd /d `"$rootDir\frontend`" && npm run dev -- --host 0.0.0.0 --port 5173"

Write-Host "[3/3] Waiting for servers to start up..." -ForegroundColor Yellow
Start-Sleep -Seconds 4

Write-Host "Opening JAN SETU in your default browser..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  JAN SETU IS NOW RUNNING!" -ForegroundColor Green
Write-Host "  - Frontend Portal : http://localhost:5173" -ForegroundColor White
Write-Host "  - Backend REST API: http://localhost:8000" -ForegroundColor White
Write-Host "  - Swagger API Docs: http://localhost:8000/docs" -ForegroundColor White
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Enter to close this launcher window (servers will keep running in their own windows)." -ForegroundColor DarkGray
Read-Host
