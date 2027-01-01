#!/usr/bin/env bash
# Starts the release and checks it answers, as the environment's smoke test.
set -euo pipefail
ENVIRONMENT="${1:?environment}"
VERSION="${APP_VERSION:?APP_VERSION}"
PORT=3100
APP_ENV="${ENVIRONMENT}" PORT="${PORT}" node src/main.js &
APP=$!
trap 'kill ${APP}' EXIT
for _ in $(seq 1 20); do curl -sf "http://localhost:${PORT}/health" >/dev/null && break; sleep 0.5; done
curl -sf "http://localhost:${PORT}/health"; echo
curl -sf "http://localhost:${PORT}/version" | grep -F "${VERSION}"; echo
curl -sf "http://localhost:${PORT}/api/rooms" | grep -q '"rooms"'
echo "Smoke test of salas-api ${VERSION} in ${ENVIRONMENT}: OK"
