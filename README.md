# AppDev -- Mobile Development Workspace

[![Expo SDK 54](https://img.shields.io/badge/Expo_SDK-54-%23000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native 0.81](https://img.shields.io/badge/React_Native-0.81-%2361dafb?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-%233178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![React 19](https://img.shields.io/badge/React-19-%2361dafb?logo=react&logoColor=black)](https://react.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A fully wired Claude Code workspace for building professional iOS and Android apps. Six specialized AI agents and 37 slash commands handle the full lifecycle from design through deployment.

---

## Projects

### PocketPoker

A local-network poker chip tracker for in-person games. Your phone replaces physical chips -- no internet required.

| Feature | Description |
|---------|-------------|
| **LAN Discovery** | Host creates a game; players join via mDNS auto-discovery or manual IP entry |
| **Real-Time Sync** | Chip stacks tracked in real-time across all connected devices via TCP + JSON Patch |
| **Physical Mode** | Designated dealer advances phases (Flop / Turn / River) and declares winners manually |
| **Persistence** | Player profiles and stats persist between sessions via SQLite |
| **Offline-First** | No internet required -- everything runs over local WiFi |

**Tech:** Expo SDK 54, React Native 0.81, TypeScript 5.9, Zustand, expo-sqlite, react-native-tcp-socket, react-native-zeroconf

**Status:** Milestone 1 complete. See `Apps/PocketPoker/README.md` for full details.

---

## Tech Stack

| Category | Tool |
|----------|------|
| **Framework** | React Native + Expo (SDK 54) |
| **Language** | TypeScript 5.9 |
| **React** | React 19 |
| **Navigation** | Expo Router 6 (file-based) |
| **State Management** | Zustand 5 (UI), TanStack Query 5 (server state) |
| **Animations** | Reanimated 4 + Moti |
| **Forms** | React Hook Form 7 + Zod 4 |
| **Icons** | Lucide React Native |
| **Testing** | Jest 29 + React Native Testing Library |
| **Linting** | ESLint 10 + Prettier 3 |
| **Build** | EAS Build |

---

## Getting Started

### Prerequisites

- macOS (Mac mini, MacBook, or iMac)
- Node.js 18+
- Claude Code

Optional (for native builds):
- Xcode -- iOS Simulator and local iOS builds
- Android Studio -- Android Emulator and local Android builds

> **No Xcode? No problem.** Use Expo Web for design iteration and Expo Go on a physical iPhone for native validation. EAS Build (cloud) handles release builds without local Xcode.

### Initial Setup

```bash
# Run the one-time environment setup
cd Claude/scripts
chmod +x setup-environment.sh
./setup-environment.sh
```

### Start Working

```bash
# Launch Claude Code in the workspace
cd AppDev
claude
```

### Create a New App

```
/appdev:new-app
```

This starts an interactive intake process: purpose, audience, platform, features -- then scaffolds the project, sets up the design system, and begins the build phase.

### Development Loop

| Target | Command | Requires |
|--------|---------|----------|
| **Expo Web (browser)** | `/appdev:preview` | Node.js only |
| **Expo Go on iPhone** | `/appdev:preview` then scan QR | iPhone with Expo Go |
| **iOS Simulator** | `/appdev:preview-ios` | Xcode |
| **Android Emulator** | `/appdev:preview-android` | Android Studio |

---

## Available Commands

37 `/appdev:*` slash commands organized by workflow phase.

### App Management

| Command | Description |
|---------|-------------|
| `/appdev:new-app` | Create a new app (interactive intake, scaffold, design, build) |
| `/appdev:open APPNAME` | Resume work on an existing app |
| `/appdev:list` | List all apps with status |
| `/appdev:delete APPNAME` | Delete an app (with confirmation) |
| `/appdev:status` | Show current app progress and open tasks |
| `/appdev:help` | List all commands |

### Development

| Command | Description |
|---------|-------------|
| `/appdev:preview` | Start Expo dev server + open Expo Web preview |
| `/appdev:preview-ios` | Boot iOS Simulator and run app |
| `/appdev:preview-android` | Boot Android Emulator and run app |
| `/appdev:preview-both` | Both simulators in parallel |
| `/appdev:preview-stop` | Stop dev server |
| `/appdev:reload` | Force-reload app in simulator |

### Design and UI

| Command | Description |
|---------|-------------|
| `/appdev:design` | Start design exploration with the UI Designer agent |
| `/appdev:screens` | List all screens with implementation status |
| `/appdev:add-screen NAME` | Scaffold a new screen |
| `/appdev:theme` | View or edit current theme (colors, fonts, spacing) |
| `/appdev:components` | List all components with usage counts |
| `/appdev:add-component NAME` | Create a new reusable component (TDD-first) |

### Packages

| Command | Description |
|---------|-------------|
| `/appdev:install PACKAGE` | Install via `npx expo install` (Expo-compatible) |
| `/appdev:uninstall PACKAGE` | Remove a package |
| `/appdev:update` | Update all dependencies |
| `/appdev:deps` | Show installed packages |

### Testing and Quality

| Command | Description |
|---------|-------------|
| `/appdev:test` | Run full test suite (with debugging on failure) |
| `/appdev:test FILE` | Run tests for a specific file |
| `/appdev:lint` | Run ESLint + Prettier check |
| `/appdev:lint-fix` | Auto-fix linting issues |
| `/appdev:typecheck` | Run TypeScript type checker |

### Build and Deploy

| Command | Description |
|---------|-------------|
| `/appdev:build-ios` | iOS development build (with pre-build verification) |
| `/appdev:build-android` | Android development build |
| `/appdev:build-production` | Production builds for both platforms |
| `/appdev:export` | Export project bundle for manual deployment |

### Session and Documentation

| Command | Description |
|---------|-------------|
| `/appdev:todo` | Show current app's task list |
| `/appdev:todo-add TASK` | Add a task to the task list |
| `/appdev:log` | View session history |
| `/appdev:decisions` | View design decisions log |
| `/appdev:brief` | View or edit project brief |
| `/appdev:clean` | Remove caches, node_modules, temp files |

---

## Agent Team

Six specialized Claude Code agents collaborate through the Agent Teams system. Each agent handles a distinct phase of the development lifecycle.

```mermaid
flowchart TD
    Lead[Lead Agent] --> UI[UI/UX Designer]
    Lead --> FE[Frontend Dev]
    Lead --> BE[Backend Dev]
    Lead --> QA[QA Tester]
    Lead --> DevOps[DevOps]
    UI --> |Design Specs| FE
    FE --> |Features| QA
    BE --> |APIs| QA
    QA --> |Reports| Lead
    DevOps --> |Builds| Lead
```

| Agent | Role | Active During |
|-------|------|---------------|
| **Lead Agent** | Orchestrates workflows, delegates tasks, manages sessions | All commands |
| **UI/UX Designer** | Designs screens, tokens, wireframes | Design phase |
| **Frontend Dev** | Implements screens and components (TDD approach) | Build phase |
| **Backend Dev** | API integration, auth, data layer | When backend is needed |
| **QA Tester** | Cross-platform validation and testing | Test phase |
| **DevOps** | EAS builds, code signing, store prep | Build and deploy phase |

### MCP Integrations

| Server | Purpose |
|--------|---------|
| **Playwright** | Expo Web preview, browser-based design iteration |
| **XcodeBuild** | iOS Simulator control (boot, install, screenshot, logs) |
| **Android ADB** | Android Emulator control (boot, install, logcat, screenshots) |

---

## Project Structure

```
AppDev/
├── .claude/
│   ├── agents/            # 6 specialized agent definitions
│   └── skills/            # 37 /appdev:* slash commands
├── .mcp.json              # Playwright, XcodeBuild, Android ADB servers
├── CLAUDE.md              # Workspace configuration for Claude Code
├── README.md              # This file
│
├── Claude/                # Claude's workspace
│   ├── config/            # ESLint, Prettier, tsconfig defaults
│   ├── docs/              # SETUP, WORKFLOW, TROUBLESHOOTING, COMMANDS
│   ├── knowledge/         # Reference docs (design system, navigation, etc.)
│   ├── scripts/           # Shell scripts called by commands
│   └── templates/         # App templates (blank, tabs, auth, ecommerce)
│
├── Apps/                  # All app projects
│   └── PocketPoker/       # LAN poker chip tracker (M1 complete)
│
└── Shared/                # Cross-app reusable code
    ├── components/        # Shared UI components
    ├── hooks/             # Shared React hooks
    ├── utils/             # Shared utility functions
    └── assets/            # Shared icons and fonts
```

### Per-App Tracking

Each app maintains its own `.claude/` folder with project-specific context:

- `project-brief.md` -- Purpose, audience, features (set during intake)
- `session-log.md` -- What happened in each session
- `design-decisions.md` -- Why X was chosen over Y
- `todo.md` -- Open work items

---

## Code Standards

- **TypeScript required** -- `.ts` / `.tsx` only, no plain JavaScript
- **Functional components** -- React hooks, no class components
- **Named exports** -- except screen components (default export for Expo Router)
- **Absolute imports** -- via `@/` prefix
- **ESLint + Prettier** enforced -- auto-format, zero lint errors

### File Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Components | PascalCase | `Button.tsx`, `HeaderCard.tsx` |
| Hooks | `use` prefix | `useAuth.ts`, `useTheme.ts` |
| Utils/services | camelCase | `apiClient.ts`, `formatDate.ts` |
| Screens | `Screen` suffix | `HomeScreen.tsx` |
| Types | `.types.ts` suffix | `User.types.ts` |

---

## Troubleshooting

See `Claude/docs/TROUBLESHOOTING.md` for solutions to common issues including Metro bundler problems, simulator connectivity, and build failures.

---

## License

This project is provided under the [MIT License](LICENSE).

---

## Author

**k1bot2026**
