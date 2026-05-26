#!/usr/bin/env bash
# SqlCinema one-command launcher (macOS / Linux)
set -e

cd "$(dirname "$0")"

# ---------- colors ----------
if [ -t 1 ]; then
  BOLD=$'\033[1m'; DIM=$'\033[2m'; RED=$'\033[31m'; GREEN=$'\033[32m'; YELLOW=$'\033[33m'; CYAN=$'\033[36m'; RESET=$'\033[0m'
else
  BOLD=''; DIM=''; RED=''; GREEN=''; YELLOW=''; CYAN=''; RESET=''
fi

banner() {
  printf '%s\n' "${BOLD}${CYAN}"
  cat <<'EOF'
   ____        _ ____ _                          
  / ___|  __ _| / ___(_)_ __   ___ _ __ ___  __ _ 
  \___ \ / _` | \___ \ | '_ \ / _ \ '_ ` _ \/ _` |
   ___) | (_| | |___) | | | | |  __/ | | | | (_| |
  |____/ \__, |_|____/|_|_| |_|\___|_| |_| |_|\__,_|
            |_|                                    
EOF
  printf '%s\n' "${RESET}${DIM}  database project · stage 2${RESET}"
  echo
}

banner

# ---------- step 1: docker ----------
if ! command -v docker >/dev/null 2>&1; then
  printf "${RED}${BOLD}✗ Docker is not installed.${RESET}\n\n"
  printf "Install Docker Desktop and try again:\n"
  printf "  ${CYAN}https://www.docker.com/products/docker-desktop/${RESET}\n\n"
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  printf "${RED}${BOLD}✗ Docker is installed but the daemon isn't running.${RESET}\n\n"
  printf "Start Docker Desktop, wait until it says 'Engine running', then re-run this script.\n\n"
  exit 1
fi

# pick the right compose command (plugin or legacy binary)
if docker compose version >/dev/null 2>&1; then
  COMPOSE="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE="docker-compose"
else
  printf "${RED}${BOLD}✗ docker compose plugin is not available.${RESET}\n\n"
  printf "Update Docker Desktop, or install the docker compose plugin separately:\n"
  printf "  ${CYAN}https://docs.docker.com/compose/install/${RESET}\n\n"
  exit 1
fi

printf "${GREEN}✓${RESET} Docker is ready (${DIM}${COMPOSE}${RESET}).\n"

# ---------- step 2: .env ----------
if [ ! -f .env ]; then
  cp .env.example .env
  printf "${GREEN}✓${RESET} Created ${BOLD}.env${RESET} from .env.example.\n"
else
  printf "${GREEN}✓${RESET} Using existing ${BOLD}.env${RESET}.\n"
fi

echo
printf "${YELLOW}▶${RESET} Building & starting containers (first run can take a few minutes)…\n\n"

# ---------- step 3: up ----------
$COMPOSE up --build -d

echo
printf "${DIM}Waiting for services to become healthy…${RESET}\n"
# give backend up to ~90s to pass its healthcheck
for i in $(seq 1 30); do
  status=$($COMPOSE ps --format json backend 2>/dev/null | tr -d '\r' || true)
  if echo "$status" | grep -q '"Health":"healthy"'; then
    break
  fi
  sleep 3
done

# load ports out of .env (defaults match .env.example)
FRONT_PORT=$(grep -E '^FRONTEND_PORT=' .env | cut -d= -f2)
BACK_PORT=$(grep -E '^BACKEND_PORT='  .env | cut -d= -f2)
FRONT_PORT=${FRONT_PORT:-3000}
BACK_PORT=${BACK_PORT:-8000}

echo
printf "${GREEN}${BOLD}✅ SqlCinema is running!${RESET}\n\n"
printf "  ${BOLD}→ App:${RESET}      ${CYAN}http://localhost:${FRONT_PORT}${RESET}\n"
printf "  ${BOLD}→ API:${RESET}      ${CYAN}http://localhost:${BACK_PORT}${RESET}    ${DIM}(docs: /docs)${RESET}\n"
printf "  ${BOLD}→ Admin:${RESET}    ${CYAN}http://localhost:${FRONT_PORT}/admin${RESET}\n\n"
printf "  ${DIM}Demo login:${RESET}    admin@sqlcinema.com / admin123\n"
printf "  ${DIM}Regular user:${RESET}  john.smith@example.com / password123\n\n"
printf "  ${DIM}Logs:${RESET}     ${COMPOSE} logs -f\n"
printf "  ${DIM}Stop:${RESET}     ${COMPOSE} down\n"
printf "  ${DIM}Wipe DB:${RESET}  ${COMPOSE} down -v   ${DIM}(removes volume so create.sql re-runs)${RESET}\n\n"
