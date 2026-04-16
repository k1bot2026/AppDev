#!/bin/bash
# ============================================================
# AppDev Environment Setup Script
# Installeert alle benodigde software op macOS voor
# React Native (Expo) development voor iOS en Android
# ============================================================

set -e

# Kleuren voor output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_header() {
  echo ""
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${BLUE}  $1${NC}"
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

print_success() {
  echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
  echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
  echo -e "${RED}❌ $1${NC}"
}

print_info() {
  echo -e "${BLUE}ℹ️  $1${NC}"
}

# ============================================================
print_header "AppDev Environment Setup"
echo "Dit script installeert alle benodigde software voor"
echo "React Native (Expo) development op macOS."
echo ""
echo "Benodigde handmatige installaties (doe dit eerst!):"
echo "  1. Xcode — via Mac App Store"
echo "  2. Android Studio — via https://developer.android.com/studio"
echo ""
read -p "Druk op Enter om door te gaan (of Ctrl+C om te annuleren)..."

# ============================================================
print_header "1/8 — Homebrew"
if command -v brew &> /dev/null; then
  print_success "Homebrew is al geïnstalleerd ($(brew --version | head -1))"
else
  print_info "Homebrew installeren..."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  
  # Voeg Homebrew toe aan PATH (Apple Silicon)
  if [[ $(uname -m) == "arm64" ]]; then
    echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
    eval "$(/opt/homebrew/bin/brew shellenv)"
  fi
  print_success "Homebrew geïnstalleerd"
fi

# ============================================================
print_header "2/8 — Node.js"
if command -v node &> /dev/null; then
  NODE_VERSION=$(node --version)
  print_success "Node.js is al geïnstalleerd ($NODE_VERSION)"
  
  # Check of het LTS is (v20+)
  NODE_MAJOR=$(echo $NODE_VERSION | cut -d. -f1 | tr -d 'v')
  if [ "$NODE_MAJOR" -lt 18 ]; then
    print_warning "Node.js versie is oud. Upgraden naar LTS..."
    brew install node@20
  fi
else
  print_info "Node.js LTS installeren..."
  brew install node@20
  print_success "Node.js geïnstalleerd ($(node --version))"
fi

echo "npm versie: $(npm --version)"

# ============================================================
print_header "3/8 — Watchman"
if command -v watchman &> /dev/null; then
  print_success "Watchman is al geïnstalleerd ($(watchman --version))"
else
  print_info "Watchman installeren..."
  brew install watchman
  print_success "Watchman geïnstalleerd"
fi

# ============================================================
print_header "4/8 — Xcode Command Line Tools"
if xcode-select -p &> /dev/null; then
  print_success "Xcode Command Line Tools zijn geïnstalleerd"
else
  print_info "Xcode Command Line Tools installeren..."
  xcode-select --install
  print_warning "Volg de popup om de installatie te voltooien, en run dit script opnieuw."
  exit 0
fi

# Check of Xcode zelf geïnstalleerd is
if [ -d "/Applications/Xcode.app" ]; then
  print_success "Xcode is geïnstalleerd"
  
  # Accepteer licentie
  sudo xcodebuild -license accept 2>/dev/null || true
else
  print_warning "Xcode is NIET geïnstalleerd!"
  print_warning "Installeer Xcode via de Mac App Store voor iOS development."
  print_warning "Download: https://apps.apple.com/app/xcode/id497799835"
fi

# ============================================================
print_header "5/8 — CocoaPods"
if command -v pod &> /dev/null; then
  print_success "CocoaPods is al geïnstalleerd ($(pod --version))"
else
  print_info "CocoaPods installeren..."
  brew install cocoapods
  print_success "CocoaPods geïnstalleerd"
fi

# ============================================================
print_header "6/8 — Java Development Kit (JDK)"
if command -v java &> /dev/null; then
  JAVA_VERSION=$(java --version 2>&1 | head -1)
  print_success "JDK is al geïnstalleerd ($JAVA_VERSION)"
else
  print_info "JDK 17 installeren (vereist voor Android)..."
  brew install --cask zulu@17
  print_success "JDK geïnstalleerd"
fi

# ============================================================
print_header "7/8 — Android Studio & SDK"
if [ -d "$HOME/Library/Android/sdk" ]; then
  print_success "Android SDK gevonden"
  
  # Stel ANDROID_HOME in
  if [ -z "$ANDROID_HOME" ]; then
    echo 'export ANDROID_HOME=$HOME/Library/Android/sdk' >> ~/.zprofile
    echo 'export PATH=$PATH:$ANDROID_HOME/emulator' >> ~/.zprofile
    echo 'export PATH=$PATH:$ANDROID_HOME/platform-tools' >> ~/.zprofile
    source ~/.zprofile 2>/dev/null || true
    print_success "ANDROID_HOME geconfigureerd in ~/.zprofile"
  fi
elif [ -d "/Applications/Android Studio.app" ]; then
  print_warning "Android Studio is geïnstalleerd maar SDK niet gevonden."
  print_warning "Open Android Studio en voltooi de setup wizard om de SDK te installeren."
else
  print_warning "Android Studio is NIET geïnstalleerd!"
  print_warning "Download: https://developer.android.com/studio"
  print_warning "Na installatie: open Android Studio → Setup Wizard → installeer SDK"
fi

# ============================================================
print_header "8/8 — Global npm packages"

# EAS CLI
if command -v eas &> /dev/null; then
  print_success "EAS CLI is al geïnstalleerd"
else
  print_info "EAS CLI installeren..."
  npm install -g eas-cli
  print_success "EAS CLI geïnstalleerd"
fi

# ============================================================
print_header "Verificatie"

echo ""
echo "Geïnstalleerde tools:"
echo "─────────────────────────────────────"
echo -n "  Node.js:       " && (node --version 2>/dev/null || echo "❌ Niet gevonden")
echo -n "  npm:           " && (npm --version 2>/dev/null || echo "❌ Niet gevonden")
echo -n "  Watchman:      " && (watchman --version 2>/dev/null || echo "❌ Niet gevonden")
echo -n "  Xcode CLT:     " && (xcode-select -p 2>/dev/null && echo "✅" || echo "❌ Niet gevonden")
echo -n "  CocoaPods:     " && (pod --version 2>/dev/null || echo "❌ Niet gevonden")
echo -n "  Java:          " && (java --version 2>&1 | head -1 || echo "❌ Niet gevonden")
echo -n "  EAS CLI:       " && (eas --version 2>/dev/null || echo "❌ Niet gevonden")
echo -n "  Android SDK:   " && ([ -d "$HOME/Library/Android/sdk" ] && echo "✅ Gevonden" || echo "⚠️ Niet gevonden")
echo -n "  Xcode:         " && ([ -d "/Applications/Xcode.app" ] && echo "✅ Gevonden" || echo "⚠️ Niet gevonden")
echo ""

print_header "Setup Voltooid!"
echo ""
echo "Volgende stappen:"
echo "  1. Als Xcode/Android Studio nog niet geïnstalleerd zijn, doe dit nu"
echo "  2. Open een nieuw terminal venster (voor PATH updates)"
echo "  3. Start Claude Code in de AppDev map"
echo "  4. Gebruik /appdev:new-app om je eerste app te bouwen!"
echo ""
print_success "Klaar! 🚀"
