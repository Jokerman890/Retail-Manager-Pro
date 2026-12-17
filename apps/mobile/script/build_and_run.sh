#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-start}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$ROOT_DIR"

show_usage() {
  cat <<'USAGE'
usage: ./script/build_and_run.sh [mode]

Modes:
  start, run              Start Expo for Expo Go
  --android, android      Start Expo and open Android
  --ios, ios              Start Expo and open iOS
  --web, web              Start Expo for web
  --export-web, export-web
                          Export the web build locally
  --doctor, doctor        Run Expo diagnostics
  --help, help            Show this help
USAGE
}

case "$MODE" in
  start|run)
    exec npx expo start
    ;;
  --android|android)
    exec npx expo start --android
    ;;
  --ios|ios)
    exec npx expo start --ios
    ;;
  --web|web)
    exec npx expo start --web
    ;;
  --export-web|export-web)
    exec npx expo export --platform web
    ;;
  --doctor|doctor)
    exec npx expo-doctor
    ;;
  --help|help)
    show_usage
    ;;
  *)
    show_usage >&2
    exit 2
    ;;
esac
