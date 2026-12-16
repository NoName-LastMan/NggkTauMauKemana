#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

# Warna output terminal
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log_info()  { echo -e "${CYAN}[setup]${NC} $1"; }
log_ok()    { echo -e "${GREEN}[ok]${NC} $1"; }
log_warn()  { echo -e "${YELLOW}[warn]${NC} $1"; }
log_err()   { echo -e "${RED}[error]${NC} $1"; }

BACKEND_PID=""
FRONTEND_PID=""
CLEANED_UP=0

stop_process_tree() {
  local pid="$1"
  if [[ -z "$pid" ]]; then
    return
  fi
  if command -v pkill >/dev/null 2>&1; then
    pkill -TERM -P "$pid" 2>/dev/null || true
  fi
  if kill -0 "$pid" 2>/dev/null; then
    kill -TERM "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
  fi
}

cleanup() {
  if [[ "$CLEANED_UP" -eq 1 ]]; then
    return
  fi
  CLEANED_UP=1

  if [[ -n "$FRONTEND_PID" ]] || [[ -n "$BACKEND_PID" ]]; then
    echo ""
    log_info "Menghentikan layanan lokal..."
    stop_process_tree "$FRONTEND_PID"
    stop_process_tree "$BACKEND_PID"
    log_ok "Backend dan Frontend sudah dihentikan."
  fi
}

trap cleanup INT TERM EXIT

# 1. Cek prasyarat
for cmd in node npm npx go; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    log_err "Perintah '$cmd' tidak ditemukan. Pastikan Node.js (>=20) dan Go (>=1.23) terpasang."
    exit 1
  fi
done

# 2. Pastikan file .env tersedia
if [[ ! -f "$ROOT_DIR/.env" ]]; then
  if [[ -f "$ROOT_DIR/.env.example" ]]; then
    cp "$ROOT_DIR/.env.example" "$ROOT_DIR/.env"
    log_warn "File .env dibuat dari .env.example."
  else
    log_err "File .env dan .env.example tidak ditemukan."
    exit 1
  fi
fi

# Muat variabel .env (abaikan komentar)
set -a
# shellcheck disable=SC1091
source "$ROOT_DIR/.env"
set +a

# 3. Pastikan dependensi npm terpasang
if [[ ! -d "$ROOT_DIR/frontend/node_modules" ]]; then
  log_info "Memasang dependensi frontend..."
  npm --prefix "$ROOT_DIR/frontend" install
fi

if [[ ! -d "$ROOT_DIR/node_modules" ]]; then
  log_info "Memasang dependensi root (Prisma & seeder)..."
  npm install
fi

# Helper cek port TCP dengan Node.js
is_port_open() {
  local host="$1"
  local port="$2"
  node -e "
    const net = require('net');
    const s = net.createConnection({ host: '$host', port: $port, timeout: 800 });
    s.on('connect', () => { s.destroy(); process.exit(0); });
    s.on('error', () => process.exit(1));
    s.on('timeout', () => { s.destroy(); process.exit(1); });
  " >/dev/null 2>&1
}

# 4. Jalankan PostgreSQL lokal jika belum aktif (default Prisma Dev port 51214)
if [[ -z "${DB_HOST:-}" || -z "${DB_PORT:-}" ]] && [[ -n "${DATABASE_URL:-}" ]]; then
  read -r PARSED_HOST PARSED_PORT < <(node -e '
    try {
      const u = new URL(process.env.DATABASE_URL);
      console.log((u.hostname || "127.0.0.1") + " " + (u.port || "5432"));
    } catch {
      console.log("127.0.0.1 51214");
    }
  ')
  DB_HOST="${DB_HOST:-$PARSED_HOST}"
  DB_PORT="${DB_PORT:-$PARSED_PORT}"
else
  DB_HOST="${DB_HOST:-127.0.0.1}"
  DB_PORT="${DB_PORT:-51214}"
fi

if is_port_open "$DB_HOST" "$DB_PORT"; then
  log_ok "PostgreSQL sudah berjalan di $DB_HOST:$DB_PORT."
else
  log_info "Menjalankan PostgreSQL lokal via Prisma Dev..."
  npx prisma dev -d
  log_info "Menunggu PostgreSQL siap di $DB_HOST:$DB_PORT..."
  for i in $(seq 1 30); do
    if is_port_open "$DB_HOST" "$DB_PORT"; then
      break
    fi
    sleep 1
  done
  if ! is_port_open "$DB_HOST" "$DB_PORT"; then
    log_err "PostgreSQL tidak merespons di $DB_HOST:$DB_PORT setelah 30 detik."
    exit 1
  fi
  log_ok "PostgreSQL siap."
fi

# 5. Generate Prisma Client, push schema, dan seed data demo (idempoten)
if [[ ! -f "$ROOT_DIR/prisma/generated/client.ts" ]] || [[ "$ROOT_DIR/prisma/schema.prisma" -nt "$ROOT_DIR/prisma/generated/client.ts" ]]; then
  log_info "Menghasilkan Prisma Client..."
  npm run db:generate
fi

if [[ "${RESET_DB:-0}" == "1" ]]; then
  if [[ "$DB_HOST" != "localhost" && "$DB_HOST" != "127.0.0.1" ]]; then
    log_err "RESET_DB=1 hanya diizinkan untuk database lokal (localhost / 127.0.0.1), bukan '$DB_HOST'."
    exit 1
  fi
  log_warn "Mereset database lokal dan menerapkan ulang skema (db:push --force-reset)..."
  npx prisma db push --config prisma7.config.ts --force-reset
else
  log_info "Menerapkan skema database (db:push)..."
  if ! npm run db:push; then
    log_err "Gagal menerapkan skema database (kemungkinan skema DB lokal berbeda dari commit sebelumnya)."
    log_warn "Jika ini database dev lokal dan aman di-reset, jalankan: RESET_DB=1 ./dev.sh"
    exit 1
  fi
fi

log_info "Memastikan data demo tersedia (db:seed)..."
npm run db:seed

# 6. Cek port Backend (8080) dan Frontend (3000)
if is_port_open "127.0.0.1" 8080; then
  log_err "Port 8080 sudah dipakai proses lain. Hentikan dulu proses tersebut sebelum menjalankan skrip ini."
  exit 1
fi
if is_port_open "127.0.0.1" 3000; then
  log_err "Port 3000 sudah dipakai proses lain. Hentikan dulu proses tersebut sebelum menjalankan skrip ini."
  exit 1
fi

# 7. Jalankan Backend Go Fiber (otomatis build ulang jika binary belum ada atau kode Go lebih baru)
NEEDS_BACKEND_BUILD=0
if [[ ! -x "$ROOT_DIR/backend/server" ]] || [[ "${REBUILD_BACKEND:-0}" == "1" ]]; then
  NEEDS_BACKEND_BUILD=1
elif [[ -n "$(find "$ROOT_DIR/backend" -type f \( -name '*.go' -o -name 'go.mod' -o -name 'go.sum' \) -newer "$ROOT_DIR/backend/server" -print -quit)" ]]; then
  NEEDS_BACKEND_BUILD=1
fi

if [[ "$NEEDS_BACKEND_BUILD" -eq 1 ]]; then
  log_info "Membangun Backend Go Fiber..."
  if ! (cd "$ROOT_DIR/backend" && go build -o server main.go); then
    log_err "Gagal mem-build backend Go. Pastikan go.mod/go.sum valid."
    exit 1
  fi
else
  log_info "Menggunakan binary backend/server yang sudah tersedia (set REBUILD_BACKEND=1 untuk build ulang)."
fi

log_info "Menjalankan Backend Go Fiber di http://localhost:8080..."
(
  cd "$ROOT_DIR/backend"
  exec ./server
) > >(sed -u 's/^/[backend] /') 2>&1 &
BACKEND_PID=$!

# Tunggu health check backend
for i in $(seq 1 30); do
  if is_port_open "127.0.0.1" 8080; then
    break
  fi
  sleep 1
done

if ! is_port_open "127.0.0.1" 8080; then
  log_err "Backend gagal berjalan di port 8080."
  exit 1
fi
log_ok "Backend siap di http://localhost:8080"

# 8. Jalankan Frontend Next.js
log_info "Menjalankan Frontend Next.js di http://localhost:3000..."
(
  cd "$ROOT_DIR/frontend"
  exec npm run dev
) > >(sed -u 's/^/[frontend] /') 2>&1 &
FRONTEND_PID=$!

echo ""
log_ok "Semua layanan berjalan! Tekan Ctrl+C untuk menghentikan."
echo -e "   Frontend : ${GREEN}http://localhost:3000${NC}"
echo -e "   Backend  : ${GREEN}http://localhost:8080/health${NC}"
echo ""

# Tunggu hingga salah satu proses berhenti
wait -n "$BACKEND_PID" "$FRONTEND_PID"
