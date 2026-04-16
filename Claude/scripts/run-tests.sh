#!/bin/bash
# ============================================================
# Run Tests
# Gebruik: ./run-tests.sh [bestand] [--coverage] [--watch]
# ============================================================

FILE=$1
EXTRA_ARGS="${@:2}"

if [ ! -f "package.json" ]; then
  echo "❌ Geen project gevonden. Navigeer naar een app directory."
  exit 1
fi

echo "🧪 Tests starten..."

if [ -n "$FILE" ] && [[ "$FILE" != --* ]]; then
  npx jest --testPathPattern="$FILE" $EXTRA_ARGS
else
  npx jest $FILE $EXTRA_ARGS
fi
