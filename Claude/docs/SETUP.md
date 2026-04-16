# Setup Guide — AppDev op macOS

## Vereisten

### Handmatige Installaties (doe dit eerst)

#### 1. Xcode (verplicht voor iOS)
- **Download**: Mac App Store → zoek "Xcode"
- **Grootte**: ~12 GB
- **Na installatie**: Open Xcode één keer, accepteer de licentie
- Installeer ook Command Line Tools:
  ```bash
  xcode-select --install
  ```

#### 2. Android Studio (verplicht voor Android)
- **Download**: https://developer.android.com/studio
- **Na installatie**:
  1. Open Android Studio
  2. Volg de Setup Wizard
  3. Installeer de aanbevolen SDK (API 34+)
  4. Maak een Virtual Device aan (AVD):
     - Klik "More Actions" → "Virtual Device Manager"
     - Kies bijv. "Pixel 7" met API 34
     - Download het system image en maak de AVD

### Automatische Installatie

Run het setup script:
```bash
cd AppDev/Claude/scripts
chmod +x setup-environment.sh
./setup-environment.sh
```

Dit script installeert:
- Homebrew (als het ontbreekt)
- Node.js LTS
- Watchman
- CocoaPods
- JDK 17
- EAS CLI

## Verificatie

Na de setup, verifieer dat alles werkt:

```bash
# Node.js
node --version    # v20.x of hoger

# npm
npm --version     # 10.x of hoger

# Expo
npx expo --version

# iOS Simulator (open Xcode → Window → Devices and Simulators)
# Of via terminal:
open -a Simulator

# Android Emulator
# Open Android Studio → Virtual Device Manager → Start een device
# Of via terminal:
emulator -list-avds
emulator -avd Pixel_7_API_34
```

## Environment Variables

Voeg toe aan je `~/.zprofile` (of `~/.zshrc`):

```bash
# Android SDK
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/tools/bin

# Java (als Zulu JDK geïnstalleerd)
export JAVA_HOME=/Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home
```

Herstart je terminal na wijzigingen.

## Claude Code Configuratie

### MCP Servers
Configureer de volgende MCP servers in Claude Code settings:

1. **Filesystem** — Standaard beschikbaar
2. **Browser** — Voor het openen van simulators en docs

### Starten
```bash
cd AppDev
claude   # Start Claude Code in de AppDev directory
```

Gebruik vervolgens:
- `/appdev:new-app` — Nieuwe app starten
- `/appdev:help` — Alle commands bekijken

## Veelvoorkomende Problemen

Zie `TROUBLESHOOTING.md` voor oplossingen bij veelvoorkomende issues.
