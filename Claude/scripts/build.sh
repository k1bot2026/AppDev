#!/bin/bash
# ============================================================
# Build Script — iOS & Android builds via EAS
# Gebruik: ./build.sh [ios|android|both] [development|preview|production]
# ============================================================

PLATFORM=${1:-"both"}
PROFILE=${2:-"development"}

if [ ! -f "package.json" ] || ! grep -q "expo" package.json; then
  echo "❌ Dit is geen Expo project. Navigeer eerst naar een app directory."
  exit 1
fi

if [ ! -f "eas.json" ]; then
  echo "⚙️  EAS configureren..."
  eas build:configure
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🔨 Build starten"
echo "  📁 App: $(basename "$(pwd)")"
echo "  📱 Platform: $PLATFORM"
echo "  📋 Profiel: $PROFILE"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

case $PLATFORM in
  ios)
    eas build --platform ios --profile "$PROFILE"
    ;;
  android)
    eas build --platform android --profile "$PROFILE"
    ;;
  both)
    eas build --platform all --profile "$PROFILE"
    ;;
  *)
    echo "❌ Onbekend platform: $PLATFORM (gebruik: ios, android, both)"
    exit 1
    ;;
esac

echo ""
echo "✅ Build gestart! Volg de voortgang op: https://expo.dev"
