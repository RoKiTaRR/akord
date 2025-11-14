#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR=$(cd "$(dirname "$0")" && pwd)
BACKEND_DIR="$ROOT_DIR/chordbook-backend"
FRONTEND_DIR="$ROOT_DIR/chordbook-frontend"

if ! command -v npm >/dev/null 2>&1; then
  echo "npm is required but not installed. Please install Node.js LTS." >&2
  exit 1
fi

pushd "$BACKEND_DIR" >/dev/null
npm install
npm run develop &
BACKEND_PID=$!
popd >/dev/null

cleanup() {
  if kill -0 "$BACKEND_PID" >/dev/null 2>&1; then
    kill "$BACKEND_PID" || true
  fi
}
trap cleanup EXIT

pushd "$FRONTEND_DIR" >/dev/null
npm install
npm run dev
popd >/dev/null
