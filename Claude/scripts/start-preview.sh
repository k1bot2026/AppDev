#!/bin/bash
# ============================================================
# Start Preview — Expo Dev Server + Simulator/Emulator
# Gebruik: ./start-preview.sh [ios|android|both]
# ============================================================

PLATFORM=${1:-"ios"}
APP_DIR=$(pwd)

# Check of we in een Expo project zitten
if [ ! -f "package.json" ] || ! grep -q "expo" package.json; then
  echo "❌ Dit is geen Expo project. Navigeer eerst naar een app directory."
  echo "   Gebruik: cd AppDev/Apps/APPNAAM"
  exit 1
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🚀 Preview starten"
echo "  📁 App: $(basename "$APP_DIR")"
echo "  📱 Platform: $PLATFORM"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

case $PLATFORM in
  ios)
    echo "📱 iOS Simulator openen..."
    npx expo start --ios
    ;;
  android)
    echo "🤖 Android Emulator openen..."
    npx expo start --android
    ;;
  both)
    echo "📱🤖 Beide platforms openen..."
    npx expo start --ios --android
    ;;
  web)
    echo "🌐 Web preview openen..."
    npx expo start --web
    ;;
  *)
    echo "❌ Onbekend platform: $PLATFORM"
    echo "   Gebruik: ios, android, both, of web"
    exit 1
    ;;
esac
