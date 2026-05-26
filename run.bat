@echo off
REM SqlCinema one-command launcher (Windows CMD)
setlocal EnableDelayedExpansion

cd /d "%~dp0"

echo.
echo  ==========================================
echo   SqlCinema  -  database project, stage 2
echo  ==========================================
echo.

REM ---------- step 1: docker ----------
where docker >nul 2>&1
if errorlevel 1 (
    echo [X] Docker is not installed.
    echo.
    echo     Install Docker Desktop and try again:
    echo     https://www.docker.com/products/docker-desktop/
    echo.
    exit /b 1
)

docker info >nul 2>&1
if errorlevel 1 (
    echo [X] Docker is installed but the daemon isn't running.
    echo.
    echo     Start Docker Desktop, wait until it says "Engine running",
    echo     then re-run this script.
    echo.
    exit /b 1
)

REM detect compose command (plugin first, then legacy binary)
docker compose version >nul 2>&1
if not errorlevel 1 (
    set "COMPOSE=docker compose"
) else (
    where docker-compose >nul 2>&1
    if not errorlevel 1 (
        set "COMPOSE=docker-compose"
    ) else (
        echo [X] docker compose plugin is not available.
        echo     Update Docker Desktop, or install docker compose:
        echo     https://docs.docker.com/compose/install/
        exit /b 1
    )
)

echo [v] Docker is ready (!COMPOSE!).

REM ---------- step 2: .env ----------
if not exist ".env" (
    copy /Y ".env.example" ".env" >nul
    echo [v] Created .env from .env.example.
) else (
    echo [v] Using existing .env.
)

echo.
echo [^>] Building ^& starting containers (first run can take a few minutes)...
echo.

REM ---------- step 3: up ----------
!COMPOSE! up --build -d
if errorlevel 1 (
    echo.
    echo [X] docker compose failed. See logs above.
    exit /b 1
)

REM read ports out of .env (fallback to 3000 / 8000)
set "FRONT_PORT=3000"
set "BACK_PORT=8000"
for /f "tokens=1,2 delims==" %%a in (.env) do (
    if /i "%%a"=="FRONTEND_PORT" set "FRONT_PORT=%%b"
    if /i "%%a"=="BACKEND_PORT"  set "BACK_PORT=%%b"
)

echo.
echo  ==========================================
echo   SqlCinema is running!
echo  ==========================================
echo.
echo     App:    http://localhost:!FRONT_PORT!
echo     API:    http://localhost:!BACK_PORT!     (docs: /docs)
echo     Admin:  http://localhost:!FRONT_PORT!/admin
echo.
echo     Demo login:   admin@sqlcinema.com / admin123
echo     Regular user: john.smith@example.com / password123
echo.
echo     Logs:    !COMPOSE! logs -f
echo     Stop:    !COMPOSE! down
echo     Wipe DB: !COMPOSE! down -v
echo.

endlocal
