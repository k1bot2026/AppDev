#!/usr/bin/env bash
# start-preview.sh APPNAME [TARGET]
# TARGET: ios | android | web | both | all (default: web)
set -euo pipefail

APP_NAME="${1:-}"
TARGET="${2:-web}"
APPDEV_ROOT="/Volumes/ProjectData/AppDev"
APP_PATH="$APPDEV_ROOT/Apps/$APP_NAME"

if [[ -z "$APP_NAME" ]]; then
  echo "ERROR: app name required. Usage: $0 APPNAME [TARGET]" >&2
  exit 1
fi

if [[ ! -d "$APP_PATH" ]]; then
  echo "ERROR: app not found at $APP_PATH" >&2
  exit 1
fi

cd "$APP_PATH"

case "$TARGET" in
  ios)
    echo "==> Booting iOS Simulator..."
    xcrun simctl boot "iPhone 15 Pro" 2>/dev/null || true
    open -a Simulator
    echo "==> Starting Expo (iOS)..."
    npx expo start --ios
    ;;
  android)
    echo "==> Looking for running Android Emulator..."
    if ! adb devices | grep -q emulator; then
      echo "==> No emulator running. Listing AVDs..."
      emulator -list-avds || { echo "Install Android Studio first." >&2; exit 1; }
      echo "Start an emulator with: emulator -avd <name> &"
      exit 1
    fi
    echo "==> Starting Expo (Android)..."
    npx expo start --android
    ;;
  web)
    echo "==> Starting Expo (Web)..."
    npx expo start --web
    ;;
  both|all)
    echo "==> Booting iOS Simulator..."
    xcrun simctl boot "iPhone 15 Pro" 2>/dev/null || true
    open -a Simulator
    echo "==> Starting Expo (dev menu)..."
    npx expo start
    ;;
  *)
    echo "ERROR: unknown target '$TARGET'. Use ios | android | web | both" >&2
    exit 1
    ;;
esac
