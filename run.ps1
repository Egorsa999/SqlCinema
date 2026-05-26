# SqlCinema one-command launcher (Windows PowerShell)
$ErrorActionPreference = "Stop"

Set-Location -Path $PSScriptRoot

function Write-Banner {
    Write-Host ""
    Write-Host "  ==========================================" -ForegroundColor Cyan
    Write-Host "   SqlCinema  -  database project, stage 2" -ForegroundColor Cyan
    Write-Host "  ==========================================" -ForegroundColor Cyan
    Write-Host ""
}

Write-Banner

# ---------- step 1: docker ----------
$dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
if (-not $dockerCmd) {
    Write-Host "[X] Docker is not installed." -ForegroundColor Red
    Write-Host ""
    Write-Host "    Install Docker Desktop and try again:"
    Write-Host "    https://www.docker.com/products/docker-desktop/" -ForegroundColor Cyan
    Write-Host ""
    exit 1
}

try {
    docker info | Out-Null
} catch {
    Write-Host "[X] Docker is installed but the daemon isn't running." -ForegroundColor Red
    Write-Host ""
    Write-Host "    Start Docker Desktop, wait until it says 'Engine running',"
    Write-Host "    then re-run this script."
    Write-Host ""
    exit 1
}

# pick compose command
$compose = $null
try {
    docker compose version 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) { $compose = "docker compose" }
} catch { }

if (-not $compose) {
    $legacy = Get-Command docker-compose -ErrorAction SilentlyContinue
    if ($legacy) { $compose = "docker-compose" }
}

if (-not $compose) {
    Write-Host "[X] docker compose plugin is not available." -ForegroundColor Red
    Write-Host ""
    Write-Host "    Update Docker Desktop, or install docker compose:"
    Write-Host "    https://docs.docker.com/compose/install/" -ForegroundColor Cyan
    exit 1
}

Write-Host "[v] Docker is ready ($compose)." -ForegroundColor Green

# ---------- step 2: .env ----------
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "[v] Created .env from .env.example." -ForegroundColor Green
} else {
    Write-Host "[v] Using existing .env." -ForegroundColor Green
}

Write-Host ""
Write-Host "[>] Building & starting containers (first run can take a few minutes)..." -ForegroundColor Yellow
Write-Host ""

# ---------- step 3: up ----------
Invoke-Expression "$compose up --build -d"
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[X] docker compose failed. See logs above." -ForegroundColor Red
    exit 1
}

# read ports from .env
$frontPort = "3000"
$backPort  = "8000"
Get-Content .env | ForEach-Object {
    if ($_ -match '^\s*FRONTEND_PORT\s*=\s*(.+)$') { $frontPort = $matches[1].Trim() }
    if ($_ -match '^\s*BACKEND_PORT\s*=\s*(.+)$')  { $backPort  = $matches[1].Trim() }
}

Write-Host ""
Write-Host "  ==========================================" -ForegroundColor Green
Write-Host "   [OK] SqlCinema is running!" -ForegroundColor Green
Write-Host "  ==========================================" -ForegroundColor Green
Write-Host ""
Write-Host "    App:    http://localhost:$frontPort"        -ForegroundColor White
Write-Host "    API:    http://localhost:$backPort     (docs: /docs)" -ForegroundColor White
Write-Host "    Admin:  http://localhost:$frontPort/admin"  -ForegroundColor White
Write-Host ""
Write-Host "    Demo login:   admin@sqlcinema.com / admin123"  -ForegroundColor Gray
Write-Host "    Regular user: john.smith@example.com / password123" -ForegroundColor Gray
Write-Host ""
Write-Host "    Logs:    $compose logs -f"   -ForegroundColor DarkGray
Write-Host "    Stop:    $compose down"      -ForegroundColor DarkGray
Write-Host "    Wipe DB: $compose down -v"   -ForegroundColor DarkGray
Write-Host ""
