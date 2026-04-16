#!/bin/bash
# ============================================================
# Clean — Ruim caches en temp bestanden op
# ============================================================

echo "🧹 Opruimen..."

# Watchman cache
watchman watch-del-all 2>/dev/null && echo "  ✅ Watchman cache opgeruimd" || true

# Metro bundler cache
rm -rf $TMPDIR/metro-* 2>/dev/null && echo "  ✅ Metro cache opgeruimd" || true

# React Native cache
rm -rf $TMPDIR/react-* 2>/dev/null && echo "  ✅ React Native cache opgeruimd" || true

# node_modules (optioneel, met bevestiging)
if [ "$1" = "--full" ]; then
  echo "  🗑  node_modules verwijderen..."
  rm -rf node_modules
  echo "  📦 Dependencies opnieuw installeren..."
  npm install
  echo "  ✅ node_modules opnieuw geïnstalleerd"
fi

# iOS build cache
if [ -d "ios" ]; then
  rm -rf ios/build ios/Pods 2>/dev/null && echo "  ✅ iOS build cache opgeruimd" || true
fi

# Expo cache
npx expo start --clear 2>/dev/null &
EXPO_PID=$!
sleep 2
kill $EXPO_PID 2>/dev/null
echo "  ✅ Expo cache opgeruimd"

echo ""
echo "✅ Klaar! Start de dev server opnieuw met: npx expo start"
