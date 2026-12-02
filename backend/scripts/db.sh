#!/usr/bin/env bash
# Manage a self-contained PostgreSQL cluster for local development.
# Usage: bash scripts/db.sh [init|start|stop|status|reset]
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
DATA_DIR="${PGDATA_DIR:-$PROJECT_DIR/.pgdata}"
LOG_FILE="$PROJECT_DIR/.pgdata.log"
PORT="${PGPORT:-5433}"
DB_NAME="${PGDATABASE_NAME:-localconnect}"
DB_USER="${PGDATABASE_USER:-localconnect}"

# Locate the PostgreSQL server binaries (pg_ctl, initdb, createdb...).
if command -v pg_config >/dev/null 2>&1; then
  PG_BIN="$(pg_config --bindir)"
else
  PG_BIN="$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -n 1)"
fi

if [[ -z "${PG_BIN:-}" || ! -x "$PG_BIN/pg_ctl" ]]; then
  echo "PostgreSQL server binaries not found. Install postgresql (client + server) first." >&2
  exit 1
fi

is_running() {
  "$PG_BIN/pg_ctl" -D "$DATA_DIR" status >/dev/null 2>&1
}

start() {
  if is_running; then
    echo "[db] already running on port $PORT"
    return
  fi
  "$PG_BIN/pg_ctl" -D "$DATA_DIR" -l "$LOG_FILE" \
    -o "-p $PORT -k /tmp -c listen_addresses=127.0.0.1" start >/dev/null
  echo "[db] started on 127.0.0.1:$PORT (log: $LOG_FILE)"
}

case "${1:-start}" in
  init)
    if [[ -d "$DATA_DIR" ]]; then
      echo "[db] cluster already initialised at $DATA_DIR"
    else
      "$PG_BIN/initdb" -D "$DATA_DIR" -U "$DB_USER" --auth=trust \
        --encoding=UTF8 --locale=C >/dev/null
      echo "[db] cluster initialised at $DATA_DIR"
    fi
    start
    if ! "$PG_BIN/psql" -h 127.0.0.1 -p "$PORT" -U "$DB_USER" -d postgres \
      -tAc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1; then
      "$PG_BIN/createdb" -h 127.0.0.1 -p "$PORT" -U "$DB_USER" "$DB_NAME"
      echo "[db] created database $DB_NAME"
    else
      echo "[db] database $DB_NAME already exists"
    fi
    ;;
  start)
    start
    ;;
  stop)
    if is_running; then
      "$PG_BIN/pg_ctl" -D "$DATA_DIR" stop -m fast >/dev/null
      echo "[db] stopped"
    else
      echo "[db] not running"
    fi
    ;;
  status)
    if is_running; then
      "$PG_BIN/pg_ctl" -D "$DATA_DIR" status
    else
      echo "[db] not running"
    fi
    ;;
  reset)
    "$PG_BIN/pg_ctl" -D "$DATA_DIR" stop -m immediate >/dev/null 2>&1 || true
    rm -rf "$DATA_DIR" "$LOG_FILE"
    echo "[db] cluster removed. Run 'npm run db:init' to recreate it."
    ;;
  *)
    echo "Usage: bash scripts/db.sh [init|start|stop|status|reset]" >&2
    exit 1
    ;;
esac
