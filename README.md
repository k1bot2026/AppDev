# AppDev — Mobile App Development Environment

> Bouw professionele iOS & Android apps met Claude Code via React Native (Expo)

## Quick Start

### Eerste keer? Setup je Mac:
```bash
cd Claude/scripts
chmod +x setup-environment.sh
./setup-environment.sh
```

### Start Claude Code:
```bash
cd AppDev
claude
```

### Maak je eerste app:
```
/appdev:new-app
```

---

## Mappenstructuur

```
AppDev/
├── CLAUDE.md              → Master configuratie (Claude Code leest dit)
├── README.md              → Dit bestand
│
├── Claude/                → Claude's werkruimte
│   ├── agents/            → Agent team definities (6 agents)
│   │   ├── lead-agent.md          → Orchestrator & projectmanager
│   │   ├── ui-designer.md         → UI/UX ontwerp specialist
│   │   ├── frontend-dev.md        → React Native developer
│   │   ├── backend-dev.md         → API & database specialist
│   │   ├── qa-tester.md           → Testing & kwaliteit
│   │   └── devops-agent.md        → Build & deployment
│   │
│   ├── skills/            → Kennis & referentie documenten
│   │   ├── design-system.md       → Kleuren, fonts, spacing systeem
│   │   ├── component-library.md   → Standaard UI componenten
│   │   ├── navigation-patterns.md → Tab, stack, drawer patronen
│   │   ├── state-management.md    → Zustand, TanStack Query, forms
│   │   ├── api-integration.md     → API client, offline, performance
│   │   ├── native-features.md     → Camera, GPS, notifications, etc.
│   │   └── app-store-guidelines.md→ iOS & Android store vereisten
│   │
│   ├── templates/         → Startpunt templates voor nieuwe apps
│   │   ├── blank-app/            → Lege basis app
│   │   ├── tabs-app/             → App met bottom tabs
│   │   ├── auth-app/             → App met login/register
│   │   └── ecommerce-app/        → Webshop app
│   │
│   ├── scripts/           → Automatisering scripts
│   │   ├── setup-environment.sh   → Mac setup (eenmalig)
│   │   ├── new-app.sh            → Nieuwe app aanmaken
│   │   ├── start-preview.sh      → Simulator starten
│   │   ├── build.sh              → iOS/Android builds
│   │   ├── run-tests.sh          → Test suite runner
│   │   └── clean.sh              → Cache opruimen
│   │
│   ├── config/            → Standaard configuraties
│   │   ├── eslint-config.json     → Code linting regels
│   │   ├── prettier-config.json   → Code formatting
│   │   └── tsconfig-base.json     → TypeScript configuratie
│   │
│   └── docs/              → Documentatie
│       ├── COMMANDS.md            → Alle /appdev commands
│       ├── SETUP.md               → Installatie handleiding
│       ├── WORKFLOW.md            → Development workflow
│       └── TROUBLESHOOTING.md     → Veelvoorkomende problemen
│
├── Apps/                  → Alle app projecten
│   └── (hier komen je apps)
│
└── Shared/                → Gedeelde resources
    ├── components/        → Herbruikbare UI componenten
    │   └── Button.tsx
    ├── hooks/             → Gedeelde hooks
    │   └── useTheme.ts
    ├── utils/             → Gedeelde utilities
    │   └── helpers.ts
    └── assets/            → Gedeelde assets
        ├── icons/
        └── fonts/
```

## Commands Overzicht

| Command | Beschrijving |
|---|---|
| `/appdev:new-app` | Start een nieuwe app |
| `/appdev:APPNAAM` | Open bestaande app |
| `/appdev:list` | Toon alle apps |
| `/appdev:preview` | Start live preview |
| `/appdev:design` | Design fase starten |
| `/appdev:screens` | Schermen overzicht |
| `/appdev:test` | Tests runnen |
| `/appdev:build-ios` | iOS build |
| `/appdev:build-android` | Android build |
| `/appdev:status` | Project status |
| `/appdev:todo` | Todo lijst |
| `/appdev:help` | Alle commands |

Zie `Claude/docs/COMMANDS.md` voor de volledige lijst.

## Tech Stack

| | Tool |
|---|---|
| **Framework** | React Native + Expo |
| **Taal** | TypeScript |
| **Navigatie** | Expo Router |
| **State** | Zustand + TanStack Query |
| **UI** | Custom design system |
| **Animaties** | Reanimated 3 |
| **Forms** | React Hook Form + Zod |
| **Testing** | Jest + RNTL |
| **Build** | EAS Build |

## Platform Targets

You don't need every toolchain installed to start building. Pick the loop that matches what you have:

| Target | Command | Requires | Notes |
|---|---|---|---|
| **Expo Web (browser)** | `/appdev:preview` | Just Node.js | **Recommended default.** Fastest hot-reload loop. Drives most design + logic iteration. |
| **Expo Go on iPhone** | `/appdev:preview` then scan QR | iPhone with Expo Go app | Real iOS validation, **no Xcode needed**. Best fallback if you can't install Xcode. |
| **iOS Simulator** | `/appdev:preview-ios` | Xcode | Optional. Native simulator on your Mac. |
| **Android Emulator** | `/appdev:preview-android` | Android Studio | Optional. Native emulator on your Mac. |
| **iOS local build** | `/appdev:build-ios` | Xcode | Optional. Cloud alternative: `npx eas build --platform ios` (no `--local`). |
| **Android local build** | `/appdev:build-android` | Android Studio + JDK | Optional. Cloud alternative same as above. |

**No Xcode? No problem.** Use Expo Web for design iteration and Expo Go on a physical iPhone for native validation. EAS Build (cloud) handles release builds without local Xcode.

If iCloud blocks the App Store install of Xcode, you can download Xcode `.xip` directly from [developer.apple.com](https://developer.apple.com/download) using a free Apple Developer account (separate from iCloud).

## Vereisten

- macOS (Mac mini, MacBook, iMac)
- Node.js 18+
- Claude Code
- Xcode — *optional*, only for iOS Simulator and local iOS builds (see Platform Targets above)
- Android Studio — *optional*, only for Android Emulator and local Android builds

Zie `Claude/docs/SETUP.md` voor de volledige installatie handleiding.
