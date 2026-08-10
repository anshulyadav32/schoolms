#!/usr/bin/env sh
# Simple wait-for script that polls the backend health endpoint until it's healthy or times out
set -e
HOST=${1:-backend}
PORT=${2:-5001}
URL=${3:-http://$HOST:$PORT/api/health}
TIMEOUT=${4:-60}

echo "Waiting for $URL (timeout ${TIMEOUT}s)"
start=$(date +%s)
while true; do
  if curl -fsS "$URL" >/dev/null 2>&1; then
    echo "Service is up: $URL"
    exit 0
  fi
  now=$(date +%s)
  elapsed=$((now - start))
  if [ $elapsed -ge $TIMEOUT ]; then
    echo "Timed out waiting for $URL"
    exit 1
  fi
  sleep 1
done
