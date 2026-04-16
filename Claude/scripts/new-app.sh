#!/bin/bash
# ============================================================
# Nieuwe App Aanmaken
# Gebruik: ./new-app.sh <app-naam> [template]
# Templates: blank, tabs, auth, ecommerce
# ============================================================

set -e

APP_NAME=$1
TEMPLATE=${2:-"blank"}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APPDEV_DIR="$(dirname "$SCRIPT_DIR")"
APPS_DIR="$(dirname "$APPDEV_DIR")/Apps"
TEMPLATE_DIR="$APPDEV_DIR/templates"
CONFIG_DIR="$APPDEV_DIR/config"

if [ -z "$APP_NAME" ]; then
  echo "❌ Gebruik: ./new-app.sh <app-naam> [template]"
  echo "   Templates: blank, tabs, auth, ecommerce"
  exit 1
fi

# Slug maken (lowercase, geen spaties)
APP_SLUG=$(echo "$APP_NAME" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd 'a-z0-9-')

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Nieuwe App: $APP_NAME"
echo "  Slug: $APP_SLUG"
echo "  Template: $TEMPLATE"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check of app al bestaat
if [ -d "$APPS_DIR/$APP_NAME" ]; then
  echo "❌ App '$APP_NAME' bestaat al in $APPS_DIR/"
  exit 1
fi

# Ga naar Apps directory
cd "$APPS_DIR"

# Expo project aanmaken
echo "📦 Expo project aanmaken..."
npx create-expo-app@latest "$APP_NAME" --template blank-typescript
cd "$APP_NAME"

# Essentiële dependencies installeren
echo "📦 Dependencies installeren..."

# Navigation
npx expo install expo-router expo-linking expo-constants expo-status-bar
npx expo install react-native-safe-area-context react-native-screens

# UI & Visuals
npx expo install expo-image expo-font expo-splash-screen expo-linear-gradient
npx expo install react-native-reanimated react-native-gesture-handler

# State Management
npm install zustand @tanstack/react-query
npx expo install @react-native-async-storage/async-storage

# Icons
npm install lucide-react-native
npx expo install react-native-svg

# Forms
npm install react-hook-form zod @hookform/resolvers

# Secure Storage
npx expo install expo-secure-store

# Haptics
npx expo install expo-haptics

# Dev tools
npm install -D @typescript-eslint/eslint-plugin @typescript-eslint/parser eslint prettier eslint-config-prettier

echo "📁 Mapstructuur aanmaken..."
mkdir -p src/components/ui
mkdir -p src/components/layout
mkdir -p src/components/forms
mkdir -p src/screens
mkdir -p src/hooks
mkdir -p src/services
mkdir -p src/stores
mkdir -p src/utils
mkdir -p src/theme
mkdir -p src/types
mkdir -p src/assets/images
mkdir -p src/assets/fonts
mkdir -p src/assets/icons
mkdir -p src/providers
mkdir -p .claude

# Claude project tracking bestanden
echo "📝 Claude project bestanden aanmaken..."

cat > .claude/project-brief.md << 'BRIEF'
# Project Brief

## App Naam
[Naam]

## Concept
[Beschrijving]

## Doelgroep
[Beschrijving]

## Platform
- [ ] iOS
- [ ] Android

## Kern Features
### Must Have
- [ ] Feature 1

### Should Have
- [ ] Feature 2

### Could Have
- [ ] Feature 3

## Design Richting
[Stijl, kleuren, sfeer]

## Technische Overwegingen
[Backend, API's, etc.]
BRIEF

cat > .claude/session-log.md << 'LOG'
# Session Log

## Sessie 1 — [Datum]
### Wat is er gedaan
- Project opgezet

### Beslissingen
- Template: [template]

### Volgende stappen
- Intake gesprek voltooien
- Design systeem configureren
LOG

cat > .claude/todo.md << 'TODO'
# Todo

## In Progress
- [ ] Project intake voltooien

## Backlog
- [ ] Design systeem configureren
- [ ] Navigatie structuur opzetten
- [ ] Basis componenten bouwen
- [ ] Eerste scherm ontwerpen
- [ ] Eerste scherm bouwen

## Done
- [x] Project opgezet
TODO

cat > .claude/design-decisions.md << 'DESIGN'
# Design Decisions

## [Datum] — Project Setup
**Beslissing**: Template [template] gekozen
**Reden**: [reden]
**Alternatieven overwogen**: [alternatieven]
DESIGN

# Configuratie bestanden kopiëren
echo "⚙️  Configuratie bestanden instellen..."

if [ -f "$CONFIG_DIR/eslint-config.json" ]; then
  cp "$CONFIG_DIR/eslint-config.json" .eslintrc.json
fi

if [ -f "$CONFIG_DIR/prettier-config.json" ]; then
  cp "$CONFIG_DIR/prettier-config.json" .prettierrc.json
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✅ App '$APP_NAME' is aangemaakt!"
echo "  📁 Locatie: $APPS_DIR/$APP_NAME"
echo ""
echo "  Volgende stappen:"
echo "  1. cd $APPS_DIR/$APP_NAME"
echo "  2. npx expo start"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
