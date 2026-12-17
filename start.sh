#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

PORT="${PORT:-3000}"
DIST_DIR="$PROJECT_DIR/dist"
WEB_DIR="${OPENCODE_WEB_DIR:-${RUNNER_TEMP:-/tmp}/omgithub-web}"
mkdir -p "$WEB_DIR"

if [[ -f package.json ]]; then
  if [[ -f package-lock.json ]]; then
    /usr/bin/time -p npm ci --no-audit --no-fund
  else
    /usr/bin/time -p npm install --no-audit --no-fund
  fi
  /usr/bin/time -p npm run build
  if [[ -d dist ]]; then DIST_DIR="$PROJECT_DIR/dist"; fi
else
  /usr/bin/time -p mkdir -p "$DIST_DIR"
  /usr/bin/time -p cp -f index.html game.js "$DIST_DIR/"
fi

if [[ ! -f "$DIST_DIR/index.html" ]]; then
  echo "Built static directory has no index.html: $DIST_DIR" >&2
  exit 1
fi

/usr/bin/time -p /usr/bin/python3 - "$WEB_DIR/deployment-output.json" "$PROJECT_DIR" "$DIST_DIR" <<'PY'
import json, sys
out, project, directory = sys.argv[1:]
with open(out, 'w', encoding='utf-8') as f:
    json.dump({'project': project, 'directory': directory}, f)
PY

export PORT
exec /usr/bin/time -p npx --yes serve -s "$DIST_DIR" -l "tcp://0.0.0.0:$PORT"
