# AppDev — Mobile App Development Environment

## Overview

AppDev is a fully wired Claude Code workspace for building professional iOS and Android apps using **React Native (Expo SDK 52+)** and **TypeScript**. A team of six specialized agents and ~37 slash commands let you design, build, test, and deploy mobile apps interactively.

## Directory Structure

```
AppDev/
├── .claude/
│   ├── agents/        # 6 specialized agents (Claude Code discoverable)
│   ├── skills/        # 37 /appdev:* slash commands
│   └── settings.local.json
├── .mcp.json          # Playwright, XcodeBuild, Android ADB MCPs
├── CLAUDE.md          # This file
├── Claude/
│   ├── config/        # ESLint, Prettier, tsconfig, gitignore
│   ├── docs/          # SETUP, WORKFLOW, TROUBLESHOOTING, COMMANDS
│   ├── knowledge/     # Reference docs (design system, navigation, etc.)
│   ├── scripts/       # Shell scripts called by skills
│   └── templates/     # Config-only app templates (blank, tabs, auth, ecommerce)
├── Apps/              # All app projects, each with its own .claude/ tracking
└── Shared/            # Cross-app components, hooks, utils
```

## Quick Start

1. Run `bash Claude/scripts/setup-environment.sh` once to install dependencies (Node, Expo CLI, Xcode tools, Android Studio).
2. `/appdev:new-app` — start a new app (intake → setup → design → build).
3. `/appdev:preview` — start the dev server and open the app in simulators.

## Available Commands

### App Management
- `/appdev:new-app` — Create a new app (interactive intake → scaffold → design → build)
- `/appdev:open APPNAME` — Resume work on an existing app
- `/appdev:list` — List all apps with status
- `/appdev:delete APPNAME` — Delete an app (with confirmation)
- `/appdev:status` — Show current app progress and open todos
- `/appdev:help` — List all commands

### Development
- `/appdev:preview` — Start Expo dev server + open Expo Web preview
- `/appdev:preview-ios` — Boot iOS Simulator and run app
- `/appdev:preview-android` — Boot Android Emulator and run app
- `/appdev:preview-both` — Both simulators in parallel
- `/appdev:preview-stop` — Stop dev server
- `/appdev:reload` — Force-reload app in simulator

### Design & UI
- `/appdev:design` — Start design exploration with the UI Designer agent
- `/appdev:screens` — List all screens with implementation status
- `/appdev:add-screen NAME` — Scaffold a new screen
- `/appdev:theme` — View/edit current theme (colors, fonts, spacing)
- `/appdev:components` — List all components with usage counts
- `/appdev:add-component NAME` — Create a new reusable component (TDD-first)

### Packages & Dependencies
- `/appdev:install PACKAGE` — Install via `npx expo install` (Expo-compatible)
- `/appdev:uninstall PACKAGE` — Remove a package
- `/appdev:update` — Update all dependencies (`expo install --fix`)
- `/appdev:deps` — Show installed packages

### Testing & Quality
- `/appdev:test` — Run full test suite (with debugging on failure)
- `/appdev:test FILE` — Run tests for a specific file
- `/appdev:lint` — Run ESLint + Prettier check
- `/appdev:lint-fix` — Auto-fix linting issues
- `/appdev:typecheck` — Run TypeScript type checker

### Build & Deploy
- `/appdev:build-ios` — iOS development build (with pre-build verification gate)
- `/appdev:build-android` — Android development build
- `/appdev:build-production` — Production builds for both platforms
- `/appdev:export` — Export project bundle for manual deployment

### Session & Documentation
- `/appdev:todo` — Show current app's todo list
- `/appdev:todo-add TASK` — Add a task to the todo list
- `/appdev:log` — View session history
- `/appdev:decisions` — View design decisions log
- `/appdev:brief` — View/edit project brief
- `/appdev:clean` — Remove caches, node_modules, temp files

## Agent Team

Agents live in `.claude/agents/`. Agent Teams (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`) lets them collaborate in parallel.

| Agent | Role | Active in |
|---|---|---|
| **Lead Agent** | Orchestrates, delegates, manages sessions | All commands |
| **UI/UX Designer** | Designs screens, tokens, wireframes | Design phase |
| **Frontend Dev** | Implements screens/components (TDD) | Build phase |
| **Backend Dev** | API integration, auth, data layer | When backend needed |
| **QA Tester** | Cross-platform validation | Test phase |
| **DevOps** | EAS builds, signing, store prep | Build/deploy phase |

### Superpowers Integration

Twelve skills wire in superpowers workflows automatically:

| Trigger | Superpowers Skill |
|---|---|
| `/appdev:new-app` (intake) | `brainstorming` → `writing-plans` |
| `/appdev:design` | `brainstorming` |
| `/appdev:add-component` | `test-driven-development` |
| `/appdev:test` (failure) | `systematic-debugging` |
| `/appdev:build-*` | `verification-before-completion` |
| Frontend/Backend agents | `test-driven-development`, `verification-before-completion` |
| QA agent | `systematic-debugging` |

## MCP Servers

Configured in `.mcp.json`:
- **Playwright** — Expo Web preview, browser-based design iteration
- **XcodeBuild** — iOS Simulator control (boot, install, screenshot, logs)
- **Android ADB** — Android Emulator control (boot, install, logcat, screenshots)

## Code Standards

- **TypeScript required** — `.ts` / `.tsx` only
- **Functional components** — React hooks, no class components
- **Named exports** — except screen components (default export for Expo Router)
- **Absolute imports** — via `@/` prefix
- **ESLint + Prettier** — auto-format, no lint errors

### File Naming

| Type | Convention | Example |
|---|---|---|
| Components | PascalCase | `Button.tsx`, `HeaderCard.tsx` |
| Hooks | `use` prefix | `useAuth.ts`, `useTheme.ts` |
| Utils/services | camelCase | `apiClient.ts`, `formatDate.ts` |
| Screens | `Screen` suffix | `HomeScreen.tsx` |
| Types | `.types.ts` suffix | `User.types.ts` |
| Constants | UPPER_SNAKE in file, camelCase filename | `colors.ts` |

## Design Principles

- **Design-first** — every screen visualized before logic
- **Component-based** — DRY, reusable
- **Platform-aware** — iOS Human Interface Guidelines + Material 3
- **Responsive** — multiple screen sizes, tablet support where relevant
- **Accessible** — labels, contrast, screen reader support
- **Performant** — lazy loading, memoization, FlatList for lists

## Tech Stack

| Category | Tool/Library |
|---|---|
| Framework | React Native + Expo (SDK 52+) |
| Language | TypeScript 5+ |
| Navigation | Expo Router (file-based) |
| State | Zustand (UI), TanStack Query (server state) |
| UI | Custom design system + Tamagui or React Native Paper |
| Animations | Reanimated 3 + Moti |
| Icons | Lucide React Native or @expo/vector-icons |
| Forms | React Hook Form + Zod |
| HTTP | Axios or fetch + TanStack Query |
| Storage | Expo SecureStore (secrets) + AsyncStorage |
| Images | Expo Image |
| Testing | Jest + React Native Testing Library |
| Linting | ESLint + Prettier |

## Per-App Tracking

Each app has its own `.claude/` folder with:
- `project-brief.md` — purpose, audience, features (set during intake)
- `session-log.md` — what happened in each session
- `design-decisions.md` — why we chose X over Y
- `todo.md` — open work

The Lead Agent maintains these automatically.

## Workflow: New App

1. Intake (purpose, audience, platform, features) — uses `brainstorming`
2. Project setup (Expo init, deps from template, scaffold dirs)
3. Design system (colors, typography, spacing, icons)
4. Navigation (tabs/drawer/stack, routes)
5. Wireframing (screen-by-screen)
6. Component library (reusable basics)
7. Screens (one at a time)
8. Functionality (business logic, API, data flows)
9. Polish (animations, micro-interactions, loading/error states)
10. Testing (unit, manual on both platforms)
11. Build (production, store prep)

## Workflow: Resume App

1. Load context (read per-app `.claude/` files)
2. Status check
3. Start dev server
4. User says what they want to do
5. Implement with live preview
6. Update logs/todos at session end

## Troubleshooting

See `Claude/docs/TROUBLESHOOTING.md`.
