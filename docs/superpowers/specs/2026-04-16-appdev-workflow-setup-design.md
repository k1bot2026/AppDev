# AppDev Workflow Setup — Design Specification

**Date:** 2026-04-16
**Status:** Approved
**Approach:** Structured + Enforced (Approach 2)

## Summary

Wire up the AppDev mobile development environment with proper Claude Code discovery (agents, skills, MCPs), full CLAUDE.md command parity (37 slash commands), Agent Teams with superpowers integration, and config-only app templates. Modeled after the working WebDev WordPress builder, adapted for React Native/Expo mobile development.

## Requirements (from brainstorming)

| Decision | Choice |
|---|---|
| Scope | Full CLAUDE.md parity (~37 commands) |
| MCPs | Playwright + XcodeBuild + Android ADB |
| Agent orchestration | Agent Teams + Superpowers skills enforced |
| Templates | Config-only (template.json per type) |
| Language | English |
| Session tracking | Full auto-tracking (scaffolded by new-app) |

---

## Section 1: Directory Structure

```
AppDev/
├── .claude/
│   ├── agents/                    # 6 agents (Claude Code discoverable)
│   │   ├── lead-agent.md
│   │   ├── ui-designer.md
│   │   ├── frontend-dev.md
│   │   ├── backend-dev.md
│   │   ├── qa-tester.md
│   │   └── devops-agent.md
│   ├── skills/                    # 37 skills (Claude Code discoverable)
│   │   ├── appdev-new-app/skill.md
│   │   ├── appdev-open/skill.md
│   │   ├── appdev-list/skill.md
│   │   ├── appdev-delete/skill.md
│   │   ├── appdev-status/skill.md
│   │   ├── appdev-help/skill.md
│   │   ├── appdev-preview/skill.md
│   │   ├── appdev-preview-ios/skill.md
│   │   ├── appdev-preview-android/skill.md
│   │   ├── appdev-preview-both/skill.md
│   │   ├── appdev-preview-stop/skill.md
│   │   ├── appdev-reload/skill.md
│   │   ├── appdev-design/skill.md
│   │   ├── appdev-screens/skill.md
│   │   ├── appdev-add-screen/skill.md
│   │   ├── appdev-theme/skill.md
│   │   ├── appdev-components/skill.md
│   │   ├── appdev-add-component/skill.md
│   │   ├── appdev-install/skill.md
│   │   ├── appdev-uninstall/skill.md
│   │   ├── appdev-update/skill.md
│   │   ├── appdev-deps/skill.md
│   │   ├── appdev-test/skill.md
│   │   ├── appdev-test-file/skill.md
│   │   ├── appdev-lint/skill.md
│   │   ├── appdev-lint-fix/skill.md
│   │   ├── appdev-typecheck/skill.md
│   │   ├── appdev-build-ios/skill.md
│   │   ├── appdev-build-android/skill.md
│   │   ├── appdev-build-production/skill.md
│   │   ├── appdev-export/skill.md
│   │   ├── appdev-todo/skill.md
│   │   ├── appdev-todo-add/skill.md
│   │   ├── appdev-log/skill.md
│   │   ├── appdev-decisions/skill.md
│   │   ├── appdev-brief/skill.md
│   │   └── appdev-clean/skill.md
│   └── settings.local.json       # Permissions + agent-teams flag
├── .mcp.json                      # Playwright + XcodeBuild + ADB
├── CLAUDE.md                      # Rewritten in English
├── Claude/
│   ├── config/                    # ESLint, Prettier, tsconfig, gitignore
│   ├── docs/                      # SETUP, WORKFLOW, TROUBLESHOOTING, COMMANDS
│   ├── knowledge/                 # Renamed from skills/ — reference docs
│   │   ├── design-system.md
│   │   ├── navigation-patterns.md
│   │   ├── component-library.md
│   │   ├── state-management.md
│   │   ├── api-integration.md
│   │   ├── performance.md
│   │   ├── native-features.md
│   │   └── app-store-guidelines.md
│   ├── scripts/                   # Shell scripts called by skills
│   │   ├── new-app.sh
│   │   ├── start-preview.sh
│   │   ├── build.sh
│   │   ├── run-tests.sh
│   │   ├── clean.sh
│   │   └── setup-environment.sh
│   └── templates/                 # Config-only templates
│       ├── blank-app/template.json
│       ├── tabs-app/template.json
│       ├── auth-app/template.json
│       └── ecommerce-app/template.json
├── Apps/                          # All app projects
│   └── <AppName>/
│       └── .claude/               # Per-app tracking (scaffolded by new-app)
│           ├── session-log.md
│           ├── design-decisions.md
│           ├── todo.md
│           └── project-brief.md
└── Shared/                        # Cross-app components, hooks, utils
```

### Key changes from current state

- `.claude/agents/` replaces `Claude/agents/` (makes agents discoverable by Claude Code)
- `.claude/skills/` is new (all 37 slash commands as invocable skills)
- `Claude/skills/` renamed to `Claude/knowledge/` (reference docs, not invocable skills)
- `.mcp.json` and `.claude/settings.local.json` are new
- All agents rewritten in English with proper YAML frontmatter

---

## Section 2: MCP Configuration

File: `.mcp.json`

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    },
    "xcodebuild": {
      "command": "npx",
      "args": ["-y", "xcodebuild-mcp@latest"]
    },
    "android-adb": {
      "command": "npx",
      "args": ["-y", "@anthropic/adb-mcp@latest"]
    }
  }
}
```

### Purpose of each MCP

- **Playwright** — Expo Web preview. Fastest feedback loop during design iteration. Agents can screenshot, click, inspect DOM. Used when running `expo start --web`.
- **XcodeBuild** — iOS Simulator control. Boot/shutdown simulators, install `.app` bundles, take screenshots, read console logs. Used by QA and Frontend agents for iOS validation.
- **Android ADB** — Android Emulator control. Boot emulators, install APKs, logcat, screenshots. Used by QA and Frontend agents for Android validation.

> **Note:** The exact npm package names for xcodebuild and adb MCPs need verification during implementation. Playwright (`@playwright/mcp`) is confirmed. The others may need adjustment based on what's actually published.

---

## Section 3: Settings & Permissions

File: `.claude/settings.local.json`

```json
{
  "permissions": {
    "allow": [
      "Bash(node --version)",
      "Bash(npm --version)",
      "Bash(npx *)",
      "Bash(npm install *)",
      "Bash(npm uninstall *)",
      "Bash(npm update *)",
      "Bash(npm run *)",
      "Bash(npm list *)",
      "Bash(expo *)",
      "Bash(npx expo *)",
      "Bash(eas *)",
      "Bash(npx eas *)",
      "Bash(bash /Volumes/ProjectData/AppDev/Claude/scripts/*)",
      "Bash(chmod +x /Volumes/ProjectData/AppDev/Claude/scripts/*)",
      "Bash(mkdir -p /Volumes/ProjectData/AppDev/Apps/*)",
      "Bash(ls /Volumes/ProjectData/AppDev/Apps/*)",
      "Bash(cd /Volumes/ProjectData/AppDev/Apps/* && *)",
      "Bash(xcrun simctl *)",
      "Bash(adb *)",
      "Bash(open -a Simulator *)",
      "Bash(jest *)",
      "Bash(npx jest *)",
      "Bash(npx tsc *)",
      "Bash(npx eslint *)",
      "Bash(npx prettier *)",
      "Bash(curl -s http://localhost:*)",
      "Bash(lsof -i :*)",
      "Bash(du -sh /Volumes/ProjectData/AppDev/*)",
      "WebFetch(domain:docs.expo.dev)",
      "WebFetch(domain:reactnative.dev)",
      "WebFetch(domain:docs.anthropic.com)",
      "WebFetch(domain:tanstack.com)",
      "WebFetch(domain:zustand-demo.pmnd.rs)",
      "mcp__playwright__*",
      "mcp__xcodebuild__*",
      "mcp__android-adb__*"
    ]
  },
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

### Rationale

- **Expo/EAS/npm commands** — agents install deps, start dev server, run builds without permission prompts
- **Simulator tools** — `xcrun simctl` for iOS, `adb` for Android, direct simulator control
- **Script execution** — all AppDev scripts pre-approved
- **App directory operations** — create/list/navigate app directories
- **Testing/linting** — Jest, TSC, ESLint, Prettier all pre-approved
- **WebFetch domains** — key docs for React Native, Expo, Zustand, TanStack
- **MCP wildcard** — all three MCP servers fully accessible
- **Agent Teams flag** — enables experimental parallel agent collaboration

---

## Section 4: Agent Definitions

All 6 agents rewritten in English with YAML frontmatter matching WebDev's pattern.

### 4a. Lead Agent

```yaml
name: lead-agent
description: Project orchestrator. Runs intake, delegates to specialists, manages sessions.
tools: Read, Write, Edit, Glob, Grep, Bash, Agent, WebSearch, WebFetch
model: sonnet
```

- **Superpowers:** Invokes `brainstorming` during new-app intake. Invokes `writing-plans` before delegating multi-step work.
- **Responsibilities:** Intake conversations, project planning, task delegation, session log updates, todo management. Primary handler for `/appdev:*` management commands.
- **Key behavior:** Reads per-app `.claude/` tracking files on session resume. Always updates `session-log.md` at end of work.

### 4b. UI/UX Designer

```yaml
name: ui-designer
description: Mobile UI/UX specialist. Designs screens, tokens, wireframes. Produces design handoffs.
tools: Read, Write, Glob, Grep, WebSearch, WebFetch
model: sonnet
```

- **Does NOT write code.** Produces structured design handoff documents (like WebDev's wp-architect).
- **Knowledge refs:** `Claude/knowledge/design-system.md`, `Claude/knowledge/navigation-patterns.md`
- **Output format:** Design handoff with color tokens, typography scale, spacing system, screen wireframes (ASCII), component specs, and platform-specific notes (iOS HIG vs Material 3).

### 4c. Frontend Developer

```yaml
name: frontend-dev
description: React Native/Expo developer. Implements screens, components, navigation from design handoffs.
tools: Read, Write, Edit, Glob, Grep, Bash
model: sonnet
```

- **Superpowers:** Uses `test-driven-development` — writes tests before implementation. Uses `verification-before-completion` before marking tasks done.
- **Knowledge refs:** `Claude/knowledge/component-library.md`, `Claude/knowledge/navigation-patterns.md`, `Claude/knowledge/performance.md`
- **Consumes** UI Designer's handoff documents. Writes TypeScript only.

### 4d. Backend Developer

```yaml
name: backend-dev
description: API integration, auth, data layer. Configures services and writes data flows.
tools: Read, Write, Edit, Glob, Grep, Bash, WebSearch, WebFetch
model: sonnet
```

- **Superpowers:** Uses `test-driven-development` for service layer code.
- **Knowledge refs:** `Claude/knowledge/api-integration.md`, `Claude/knowledge/state-management.md`
- **Scope:** API clients, Zustand/TanStack Query setup, auth flows (SecureStore), database integrations, environment config.

### 4e. QA Tester

```yaml
name: qa-tester
description: Tests on both platforms. Runs unit tests, validates UI, reports bugs with repro steps.
tools: Read, Glob, Grep, Bash
model: sonnet
```

- **Superpowers:** Uses `systematic-debugging` when investigating failures. Uses `verification-before-completion` for test reports.
- **MCP access:** Playwright (Expo Web), XcodeBuild (iOS Sim), ADB (Android Emu) for cross-platform validation.
- **Output:** Structured test reports with pass/fail, screenshots, repro steps for failures.

### 4f. DevOps Engineer

```yaml
name: devops-agent
description: Builds, deploys, configures EAS. Handles app signing and store preparation.
tools: Read, Write, Edit, Glob, Grep, Bash
model: sonnet
```

- **Knowledge refs:** `Claude/knowledge/app-store-guidelines.md`, `Claude/knowledge/native-features.md`
- **Scope:** EAS Build config, app.json/app.config.ts management, environment variables, production builds, store asset preparation (icons, splash, screenshots).

### Cross-agent patterns

- Each agent's instructions include the project root path (`/Volumes/ProjectData/AppDev/`) and per-app path conventions (`Apps/APPNAME/`)
- Each agent reads `Apps/APPNAME/.claude/project-brief.md` for context
- Frontend + Backend agents log design decisions to `Apps/APPNAME/.claude/design-decisions.md`
- Lead agent owns `session-log.md` and `todo.md`

---

## Section 5: Skills (Slash Commands)

All 37 commands as `.claude/skills/appdev-<name>/skill.md` files with YAML frontmatter.

### 5a. App Management (6 skills)

| Skill | Trigger | Superpowers | Key behavior |
|---|---|---|---|
| `appdev-new-app` | `/appdev:new-app` | brainstorming, writing-plans | Validates name, runs `new-app.sh`, scaffolds `.claude/` tracking, interactive intake, delegates to agent team |
| `appdev-open` | `/appdev:open APPNAME` | — | Reads per-app `.claude/` files, restores context, starts Expo, presents status, asks what to work on |
| `appdev-list` | `/appdev:list` | — | Lists `Apps/*/` dirs, reads each `app.json`, shows name/platform/status table |
| `appdev-delete` | `/appdev:delete APPNAME` | — | Confirms twice, removes app directory, updates logs |
| `appdev-status` | `/appdev:status` | — | Reads current app's tracking files, shows progress, open todos, recent decisions |
| `appdev-help` | `/appdev:help` | — | Lists all commands with descriptions |

### 5b. Development (6 skills)

| Skill | Trigger | Superpowers | Key behavior |
|---|---|---|---|
| `appdev-preview` | `/appdev:preview` | — | Runs `start-preview.sh`, starts Expo dev server, opens Expo Web in Playwright |
| `appdev-preview-ios` | `/appdev:preview-ios` | — | Boots iOS Simulator via `xcrun simctl`, runs `expo start --ios` |
| `appdev-preview-android` | `/appdev:preview-android` | — | Boots Android Emulator via `adb`, runs `expo start --android` |
| `appdev-preview-both` | `/appdev:preview-both` | — | Boots both simulators in parallel |
| `appdev-preview-stop` | `/appdev:preview-stop` | — | Kills Expo process, optionally shuts down simulators |
| `appdev-reload` | `/appdev:reload` | — | Sends reload command to running Expo instance |

### 5c. Design & UI (6 skills)

| Skill | Trigger | Superpowers | Key behavior |
|---|---|---|---|
| `appdev-design` | `/appdev:design` | brainstorming | Delegates to ui-designer agent, produces design handoff, gets user approval, hands off to frontend-dev |
| `appdev-screens` | `/appdev:screens` | — | Scans `app/` directory for screen files, shows list with implementation status |
| `appdev-add-screen` | `/appdev:add-screen NAME` | — | Creates screen file from convention, registers in navigation, updates screens list |
| `appdev-theme` | `/appdev:theme` | — | Reads/displays current theme config (colors, fonts, spacing), allows inline editing |
| `appdev-components` | `/appdev:components` | — | Scans `components/`, shows all components with usage count |
| `appdev-add-component` | `/appdev:add-component NAME` | test-driven-development | Creates component file + test file + exports from index |

### 5d. Packages & Dependencies (4 skills)

| Skill | Trigger | Superpowers | Key behavior |
|---|---|---|---|
| `appdev-install` | `/appdev:install PACKAGE` | — | Runs `npx expo install` (preferred for Expo compat), verifies install |
| `appdev-uninstall` | `/appdev:uninstall PACKAGE` | — | Removes package, checks for broken imports |
| `appdev-update` | `/appdev:update` | — | Runs `npx expo install --fix`, checks for breaking changes |
| `appdev-deps` | `/appdev:deps` | — | Reads package.json, displays categorized dependency table |

### 5e. Testing & Quality (5 skills)

| Skill | Trigger | Superpowers | Key behavior |
|---|---|---|---|
| `appdev-test` | `/appdev:test` | verification-before-completion, systematic-debugging (on failure) | Runs `npx jest`, reports results, on failure switches to debugging |
| `appdev-test-file` | `/appdev:test FILE` | — | Runs jest for specific file/pattern |
| `appdev-lint` | `/appdev:lint` | — | Runs ESLint + Prettier check, reports issues |
| `appdev-lint-fix` | `/appdev:lint-fix` | — | Runs ESLint --fix + Prettier --write, reports changes |
| `appdev-typecheck` | `/appdev:typecheck` | — | Runs `npx tsc --noEmit`, reports type errors |

### 5f. Build & Deploy (4 skills)

| Skill | Trigger | Superpowers | Key behavior |
|---|---|---|---|
| `appdev-build-ios` | `/appdev:build-ios` | verification-before-completion | Pre-build gate (lint+typecheck+test), delegates to devops-agent, runs EAS Build for iOS |
| `appdev-build-android` | `/appdev:build-android` | verification-before-completion | Same gate, EAS Build for Android |
| `appdev-build-production` | `/appdev:build-production` | verification-before-completion | Full test suite + both platform builds |
| `appdev-export` | `/appdev:export` | — | Exports project bundle for manual deployment |

### 5g. Session & Documentation (6 skills)

| Skill | Trigger | Superpowers | Key behavior |
|---|---|---|---|
| `appdev-todo` | `/appdev:todo` | — | Reads + displays `Apps/APPNAME/.claude/todo.md` |
| `appdev-todo-add` | `/appdev:todo-add TASK` | — | Appends to todo.md with timestamp |
| `appdev-log` | `/appdev:log` | — | Reads + displays `session-log.md` |
| `appdev-decisions` | `/appdev:decisions` | — | Reads + displays `design-decisions.md` |
| `appdev-brief` | `/appdev:brief` | — | Reads + allows editing of `project-brief.md` |
| `appdev-clean` | `/appdev:clean` | — | Runs `clean.sh`, removes caches, node_modules, temp files |

---

## Section 6: Config-Only Templates

Each template in `Claude/templates/` contains a `template.json` that `new-app.sh` reads after running `npx create-expo-app`.

### Template JSON format

```json
{
  "name": "tabs-app",
  "description": "Tab-based app with bottom navigation, 3+ screens, and shared layout",
  "dependencies": {
    "core": [
      "expo-router",
      "react-native-reanimated",
      "react-native-gesture-handler",
      "react-native-safe-area-context",
      "react-native-screens",
      "expo-status-bar",
      "expo-image"
    ],
    "state": ["zustand", "@tanstack/react-query"],
    "forms": ["react-hook-form", "zod"],
    "ui": ["moti", "lucide-react-native"]
  },
  "devDependencies": [
    "jest",
    "@testing-library/react-native",
    "@types/react",
    "eslint",
    "prettier"
  ],
  "navigation": {
    "type": "tabs",
    "screens": ["HomeScreen", "SearchScreen", "ProfileScreen"],
    "layout": "app/(tabs)/_layout.tsx"
  },
  "scaffoldDirs": [
    "app/(tabs)",
    "app/(auth)",
    "components/ui",
    "components/shared",
    "hooks",
    "services",
    "utils",
    "types",
    "constants",
    "assets/images",
    "assets/fonts"
  ],
  "scaffoldFiles": {
    "constants/colors.ts": "theme-colors-template",
    "constants/spacing.ts": "theme-spacing-template",
    "constants/typography.ts": "theme-typography-template",
    "hooks/useColorScheme.ts": "color-scheme-hook-template",
    "types/navigation.types.ts": "navigation-types-template"
  },
  "configs": {
    "eslint": "Claude/config/eslint-config.json",
    "prettier": "Claude/config/prettier-config.json",
    "tsconfig": "Claude/config/tsconfig-base.json",
    "gitignore": "Claude/config/gitignore-template"
  }
}
```

### Four templates

| Template | Navigation | Preset screens | Extra deps |
|---|---|---|---|
| `blank-app` | Stack only | Single `HomeScreen` | Core only |
| `tabs-app` | Bottom tabs + stack | Home, Search, Profile | Core + all |
| `auth-app` | Auth flow + tabs | Login, Register, Home, Profile | Core + all + `expo-secure-store` |
| `ecommerce-app` | Tabs + nested stacks | Home, Categories, Cart, Account, ProductDetail | Core + all + `expo-secure-store`, `@stripe/stripe-react-native` |

### How `new-app.sh` uses templates

1. Run `npx create-expo-app@latest AppName --template blank-typescript`
2. Read `template.json` for the chosen template
3. Run `npx expo install` for all dependencies from config
4. Run `npm install -D` for all devDependencies
5. Create all `scaffoldDirs`
6. Generate `scaffoldFiles` from inline TypeScript stubs
7. Copy config files (eslint, prettier, tsconfig, gitignore)
8. Scaffold per-app `.claude/` tracking files (session-log, todo, decisions, brief)
9. Write `app.json` with sensible defaults

---

## Section 7: CLAUDE.md Rewrite

Full rewrite in English. Structure:

1. **Project Overview** — What AppDev is, what it builds, tech stack summary
2. **Directory Structure** — Matches the layout in Section 1
3. **Quick Start** — `setup-environment.sh` then `/appdev:new-app` then `/appdev:preview`
4. **Available Commands** — All 37 commands grouped by section with one-line descriptions
5. **Agent Team** — 6 agents with roles, when they activate, superpowers skills they use
6. **MCP Servers** — Playwright, XcodeBuild, ADB with what each enables
7. **Code Standards** — TypeScript required, functional components, named exports, absolute imports, file naming conventions
8. **Design Principles** — Mobile-first, platform-aware (iOS HIG / Material 3), accessible, performant
9. **Workflow: New App** — 11-step lifecycle
10. **Workflow: Resume App** — 6-step resume flow
11. **Tech Stack Table** — Full stack reference
12. **Per-App Tracking** — `.claude/` folder explanation (session-log, decisions, todo, brief)
13. **Knowledge Base** — Points to `Claude/knowledge/` for reference docs

### Removed from current CLAUDE.md

- Dutch language
- References to commands that don't match actual skill names
- MCP references that don't apply (Sequential Thinking, Filesystem are built-in)

### Added

- Superpowers integration section (which skills wire into which commands)
- Agent Teams note (experimental flag, how agents collaborate)
- Quick troubleshooting pointer to `Claude/docs/TROUBLESHOOTING.md`

---

## Section 8: Superpowers Integration Map

Superpowers calls are embedded directly in **skill markdown** as required steps. Not optional.

### Integration points

| Trigger | Superpowers skill | Where enforced | What it does |
|---|---|---|---|
| `/appdev:new-app` | `brainstorming` | Step 7 of skill (after scaffold) | Intake: purpose, audience, platform, features, style |
| `/appdev:new-app` | `writing-plans` | Step 8 of skill (after brainstorming) | Creates implementation plan before agents build |
| `/appdev:design` | `brainstorming` | Step 1 of skill | Design exploration with UI Designer |
| `/appdev:add-component` | `test-driven-development` | Step 2 of skill | Write test first, then implement |
| `/appdev:test` (on failure) | `systematic-debugging` | Conditional | When tests fail, switch to debugging workflow |
| `/appdev:build-ios` | `verification-before-completion` | Step 1 (pre-build gate) | Lint + typecheck + test must pass first |
| `/appdev:build-android` | `verification-before-completion` | Step 1 (pre-build gate) | Same gate |
| `/appdev:build-production` | `verification-before-completion` | Step 1 (pre-build gate) | Full test suite + both platforms |
| Frontend Dev agent | `test-driven-development` | Agent instructions | TDD for all new components/screens |
| Frontend Dev agent | `verification-before-completion` | Agent instructions | Verify before reporting done |
| Backend Dev agent | `test-driven-development` | Agent instructions | TDD for service layer, API clients |
| QA Tester agent | `systematic-debugging` | Agent instructions | Structured debugging for failures |

### Intentionally NOT integrated

Simple/read-only commands (list, status, deps, log, todo, help, clean, reload) and mechanical operations (install, uninstall, update, preview-*) have no superpowers overhead.

**Result:** 12 of 37 skills have superpowers integration. The rest stay lightweight.

---

## Implementation Notes

### Files to create (new)

- `.claude/settings.local.json`
- `.mcp.json`
- `.claude/agents/` — 6 agent markdown files (rewritten from `Claude/agents/`)
- `.claude/skills/` — 37 skill directories, each with `skill.md`
- `Claude/templates/*/template.json` — 4 template configs

### Files to modify

- `CLAUDE.md` — full rewrite in English
- `Claude/scripts/new-app.sh` — update to use template.json configs
- `Claude/scripts/start-preview.sh` — update for Expo Web + simulator support

### Files to rename/move

- `Claude/skills/` renamed to `Claude/knowledge/`

### Files to delete

- `Claude/agents/` — replaced by `.claude/agents/` (content rewritten, not copied)

### Existing files preserved as-is

- `Claude/config/*` — ESLint, Prettier, tsconfig, gitignore configs
- `Claude/docs/*` — SETUP, WORKFLOW, TROUBLESHOOTING, COMMANDS
- `Claude/scripts/build.sh`, `run-tests.sh`, `clean.sh`, `setup-environment.sh`
- `Shared/*` — cross-app shared code
- `Apps/TestApp/` — existing test app
