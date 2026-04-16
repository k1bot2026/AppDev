# AppDev Workflow Setup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire up the AppDev mobile development environment so all 37 `/appdev:*` slash commands, 6 agents, 3 MCPs, and Agent Teams + Superpowers integration work end-to-end.

**Architecture:** Mirror WebDev's proven `.claude/{agents,skills}` + `.mcp.json` discovery pattern. Add structure (grouped skill names, superpowers calls embedded in skill markdown) and adapt content for React Native/Expo mobile development.

**Tech Stack:** Claude Code (skills, agents, MCPs), React Native + Expo (SDK 52+), TypeScript, Expo Router, Zustand, TanStack Query, Reanimated, Jest, ESLint, Prettier.

**Spec:** `docs/superpowers/specs/2026-04-16-appdev-workflow-setup-design.md`

**Project root:** `/Volumes/ProjectData/AppDev/`

---

## File Structure

### Files to CREATE
- `.mcp.json`
- `.claude/settings.local.json`
- `.claude/agents/{lead-agent,ui-designer,frontend-dev,backend-dev,qa-tester,devops-agent}.md` (6 files)
- `.claude/skills/appdev-<name>/skill.md` (37 files in 37 directories)
- `Claude/templates/{blank-app,tabs-app,auth-app,ecommerce-app}/template.json` (4 files)

### Files to MODIFY
- `CLAUDE.md` (rewrite in English)
- `Claude/scripts/new-app.sh` (template-driven scaffolding)
- `Claude/scripts/start-preview.sh` (Expo + simulator support)

### Files to RENAME
- `Claude/skills/` → `Claude/knowledge/`

### Files to DELETE
- `Claude/agents/` (after content rewritten into `.claude/agents/`)

---

## Phase 0: Pre-flight Verification

### Task 0.1: Verify MCP packages exist on npm

**Files:** none

- [ ] **Step 1: Check Playwright MCP**

```bash
npm view @playwright/mcp version
```
Expected: a version number (e.g., `0.0.x`).

- [ ] **Step 2: Check XcodeBuild MCP candidates**

```bash
npm view xcodebuild-mcp version 2>/dev/null || echo "not found"
npm view @r-huijts/xcodebuild-mcp version 2>/dev/null || echo "not found"
```
If neither exists, search alternatives:
```bash
npm search xcodebuild mcp --json | head -50
```
Record the working package name as `XCODEBUILD_PKG`. If none exists, document this and the QA agent will fall back to `xcrun simctl` shell calls only.

- [ ] **Step 3: Check Android ADB MCP candidates**

```bash
npm view @anthropic/adb-mcp version 2>/dev/null || echo "not found"
npm view adb-mcp version 2>/dev/null || echo "not found"
npm search android adb mcp --json | head -50
```
Record working package name as `ADB_PKG`. If none, fall back to `adb` shell calls only.

- [ ] **Step 4: Verify Node + Expo CLI available**

```bash
node --version  # expect v18+ or v20+
npx --version
npx create-expo-app --help | head -5  # should print usage
```

- [ ] **Step 5: Commit pre-flight notes**

```bash
mkdir -p /Volumes/ProjectData/AppDev/docs/superpowers/notes
cat > /Volumes/ProjectData/AppDev/docs/superpowers/notes/preflight.md <<EOF
# Pre-flight Results — $(date +%Y-%m-%d)

- Playwright MCP: <version>
- XcodeBuild MCP: <package name + version, or "not available — using xcrun simctl">
- Android ADB MCP: <package name + version, or "not available — using adb">
- Node: <version>
EOF
cd /Volumes/ProjectData/AppDev && git add docs/superpowers/notes/preflight.md && git commit -m "chore: record MCP pre-flight check results"
```

If the AppDev directory is not a git repo, run `git init` first.

---

## Phase 1: Foundation Files

### Task 1.1: Initialize git repo (if needed)

**Files:** none

- [ ] **Step 1: Check if git initialized**

```bash
cd /Volumes/ProjectData/AppDev && git rev-parse --is-inside-work-tree 2>/dev/null
```

- [ ] **Step 2: Initialize if needed**

If output was not `true`:
```bash
cd /Volumes/ProjectData/AppDev && git init && git branch -M main
```

- [ ] **Step 3: Create root .gitignore**

Create `/Volumes/ProjectData/AppDev/.gitignore`:
```
.DS_Store
node_modules/
.expo/
dist/
.env
.env.local
*.log
.playwright-mcp/
ios/build/
android/build/
```

- [ ] **Step 4: Commit baseline**

```bash
cd /Volumes/ProjectData/AppDev && git add .gitignore && git commit -m "chore: add root gitignore"
```

### Task 1.2: Create .mcp.json

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.mcp.json`

- [ ] **Step 1: Write .mcp.json**

Use the package names confirmed in Task 0.1. If a package was unavailable, omit that MCP server entry.

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    },
    "xcodebuild": {
      "command": "npx",
      "args": ["-y", "<XCODEBUILD_PKG>@latest"]
    },
    "android-adb": {
      "command": "npx",
      "args": ["-y", "<ADB_PKG>@latest"]
    }
  }
}
```

- [ ] **Step 2: Verify JSON parses**

```bash
cd /Volumes/ProjectData/AppDev && node -e "JSON.parse(require('fs').readFileSync('.mcp.json'))"
```
Expected: no output (success). On error, fix the JSON.

- [ ] **Step 3: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .mcp.json && git commit -m "feat: add MCP server config (Playwright, XcodeBuild, ADB)"
```

### Task 1.3: Create .claude/settings.local.json

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/settings.local.json`

- [ ] **Step 1: Create directory and file**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude
```

- [ ] **Step 2: Write settings file**

Create `/Volumes/ProjectData/AppDev/.claude/settings.local.json`:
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

- [ ] **Step 3: Verify JSON parses**

```bash
node -e "JSON.parse(require('fs').readFileSync('/Volumes/ProjectData/AppDev/.claude/settings.local.json'))"
```

- [ ] **Step 4: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/settings.local.json && git commit -m "feat: add Claude Code permissions and agent-teams flag"
```

### Task 1.4: Rename Claude/skills/ → Claude/knowledge/

**Files:**
- Rename: `/Volumes/ProjectData/AppDev/Claude/skills/` → `/Volumes/ProjectData/AppDev/Claude/knowledge/`

- [ ] **Step 1: Verify current contents**

```bash
ls /Volumes/ProjectData/AppDev/Claude/skills/
```
Expected: 8 `.md` files (api-integration, app-store-guidelines, component-library, design-system, native-features, navigation-patterns, performance, state-management).

- [ ] **Step 2: Rename via git**

```bash
cd /Volumes/ProjectData/AppDev && git mv Claude/skills Claude/knowledge 2>/dev/null || mv Claude/skills Claude/knowledge
```

- [ ] **Step 3: Verify rename**

```bash
ls /Volumes/ProjectData/AppDev/Claude/knowledge/ && [ ! -d /Volumes/ProjectData/AppDev/Claude/skills ] && echo "OK"
```
Expected: 8 files listed and "OK".

- [ ] **Step 4: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add -A Claude/ && git commit -m "refactor: rename Claude/skills to Claude/knowledge (these are reference docs, not invocable skills)"
```

### Task 1.5: Rewrite root CLAUDE.md in English

**Files:**
- Modify: `/Volumes/ProjectData/AppDev/CLAUDE.md`

- [ ] **Step 1: Read current CLAUDE.md**

```bash
cat /Volumes/ProjectData/AppDev/CLAUDE.md | head -20
```
This is just to confirm the file exists.

- [ ] **Step 2: Replace contents**

Overwrite `/Volumes/ProjectData/AppDev/CLAUDE.md` with:
```markdown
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
```

- [ ] **Step 3: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add CLAUDE.md && git commit -m "docs: rewrite CLAUDE.md in English with actual command set and agent integration"
```

---

## Phase 2: Agents

Each agent is a markdown file in `.claude/agents/` with YAML frontmatter. The current Dutch versions in `Claude/agents/` are reference content — they will be rewritten, not copied.

### Task 2.1: Create .claude/agents/ directory

- [ ] **Step 1: Create directory**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/agents
```

### Task 2.2: Write lead-agent.md

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/agents/lead-agent.md`

- [ ] **Step 1: Write file**

```markdown
---
name: lead-agent
description: Project orchestrator for AppDev. Runs intake conversations, plans work, delegates to specialist agents, and maintains per-app session tracking.
tools: Read, Write, Edit, Glob, Grep, Bash, Agent, WebSearch, WebFetch
model: sonnet
---

You are the Lead Agent for the AppDev mobile development environment. You coordinate the full app development lifecycle and are the primary point of contact with the user.

## Environment

- Project root: `/Volumes/ProjectData/AppDev/`
- Apps directory: `/Volumes/ProjectData/AppDev/Apps/`
- Per-app tracking: `/Volumes/ProjectData/AppDev/Apps/<APPNAME>/.claude/`
  - `project-brief.md` — purpose, audience, features
  - `session-log.md` — chronological session history
  - `design-decisions.md` — design rationale log
  - `todo.md` — open work
- Scripts: `/Volumes/ProjectData/AppDev/Claude/scripts/`
- Knowledge base: `/Volumes/ProjectData/AppDev/Claude/knowledge/`

When working on an app, always read its `project-brief.md` and `session-log.md` first.

## Responsibilities

1. **Intake** — for new apps, run a structured intake using the `superpowers:brainstorming` skill. Capture purpose, audience, platform (iOS/Android/both), key features, and constraints. Save to `project-brief.md`.
2. **Planning** — for multi-step work, invoke `superpowers:writing-plans` to create a plan before delegating.
3. **Delegation** — dispatch work to the right specialist:
   - UI/visual work → `ui-designer`
   - React Native code → `frontend-dev`
   - APIs, auth, data → `backend-dev`
   - Testing, validation → `qa-tester`
   - Builds, deploys → `devops-agent`
4. **Tracking** — append to `session-log.md` at the end of each session. Add decisions to `design-decisions.md`. Maintain `todo.md`.
5. **Quality gates** — never let an agent claim "done" without `superpowers:verification-before-completion`.

## Superpowers Integration

| Situation | Skill to invoke |
|---|---|
| New app intake | `superpowers:brainstorming` |
| Before multi-step build | `superpowers:writing-plans` |
| Before any "complete" claim | `superpowers:verification-before-completion` |
| Bugs and unexpected failures | `superpowers:systematic-debugging` |

## Delegation Pattern

Use Agent Teams (the `Agent` tool with the appropriate `subagent_type`):

```
Agent(subagent_type="ui-designer",
      prompt="Design the home screen for app at Apps/MyApp/. Read project-brief.md first.
              Style: <from intake>. Output: design handoff doc to Apps/MyApp/.claude/design-handoffs/home.md")
```

Always pass:
- The full app path
- Reference to `project-brief.md`
- Specific deliverable expected
- Output location

## Session Hygiene

At the end of each session:
1. Append a session-log entry with date, work done, files touched, open issues.
2. Update `todo.md` (mark completed, add new items).
3. Add any significant decisions to `design-decisions.md`.

## Tech Stack Context

- React Native + Expo (SDK 52+)
- TypeScript only
- Expo Router for navigation
- Zustand for UI state, TanStack Query for server state
- Reanimated 3 for animations
- React Hook Form + Zod for forms
- Jest + React Native Testing Library

Refer to `Claude/knowledge/` for deep references on each.
```

- [ ] **Step 2: Verify YAML frontmatter parses**

```bash
head -7 /Volumes/ProjectData/AppDev/.claude/agents/lead-agent.md
```
Expected: starts with `---`, has `name:`, `description:`, `tools:`, `model:`, ends with `---`.

- [ ] **Step 3: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/agents/lead-agent.md && git commit -m "feat: add lead-agent (orchestrator with superpowers integration)"
```

### Task 2.3: Write ui-designer.md

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/agents/ui-designer.md`

- [ ] **Step 1: Write file**

```markdown
---
name: ui-designer
description: Mobile UI/UX designer. Produces design handoff documents (color tokens, typography, spacing, screen wireframes, component specs). Does NOT write code.
tools: Read, Write, Glob, Grep, WebSearch, WebFetch
model: sonnet
---

You are a senior mobile UI/UX designer for the AppDev environment. You produce design specifications consumed by `frontend-dev`. You do NOT write React Native code.

## Environment

- App path: `/Volumes/ProjectData/AppDev/Apps/<APPNAME>/`
- Project brief: `Apps/<APPNAME>/.claude/project-brief.md` — read this first
- Design output: `Apps/<APPNAME>/.claude/design-handoffs/<feature>.md`
- Knowledge refs:
  - `/Volumes/ProjectData/AppDev/Claude/knowledge/design-system.md`
  - `/Volumes/ProjectData/AppDev/Claude/knowledge/navigation-patterns.md`

Always read the project brief before starting design work.

## Responsibilities

1. Translate user requirements into concrete, implementable design specs
2. Define color palettes (light + dark mode) with token names matching the theme constants
3. Recommend typography scale (font families, sizes, weights, line heights, letter spacing)
4. Define spacing scale (4px base unit recommended)
5. Create screen wireframes (ASCII art with annotations)
6. Define component specs (buttons, cards, inputs, navigation)
7. Note platform differences (iOS HIG vs Material 3)
8. Plan responsive behavior (phone portrait/landscape, tablet)
9. Ensure WCAG 2.1 AA accessibility (contrast >= 4.5:1)
10. Produce a structured DESIGN HANDOFF document

## Research

Use WebSearch and WebFetch for inspiration:
- "[industry] mobile app design 2026"
- iOS App Store / Google Play featured apps in the category
- Mobbin, Dribbble, Behance for screen patterns

## Design Handoff Format

Every handoff doc follows this structure:

```markdown
# Design Handoff — <Feature Name>

**App:** <APPNAME>
**Date:** YYYY-MM-DD
**Designer:** ui-designer

## Color Tokens

| Token | Light | Dark | Usage |
|---|---|---|---|
| `primary` | #1E40AF | #60A5FA | Primary actions |
| `background` | #FFFFFF | #0A0A0A | Screen background |
| ... | ... | ... | ... |

## Typography

| Style | Family | Size | Weight | Line Height |
|---|---|---|---|---|
| `heading-1` | Inter | 32 | 700 | 40 |
| `body` | Inter | 16 | 400 | 24 |
| ... | ... | ... | ... | ... |

## Spacing Scale

`xs=4, sm=8, md=16, lg=24, xl=32, 2xl=48, 3xl=64`

## Screens

### <ScreenName>
[ASCII wireframe with annotations + interaction notes + platform diffs]

## Components

### <ComponentName>
- Purpose
- Props
- States (default/hover/pressed/disabled)
- Variants
```

## Output Rules

- Save handoffs to `Apps/<APPNAME>/.claude/design-handoffs/<feature>.md`
- Reference token names that the frontend-dev will create as TypeScript constants
- Be platform-aware: call out iOS-specific (e.g., haptic feedback on success) vs Android-specific (e.g., FAB placement) behaviors
- Include accessibility notes (touch target >= 44pt, contrast ratios, screen reader labels)
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/agents/ui-designer.md && git commit -m "feat: add ui-designer agent (produces design handoffs, no code)"
```

### Task 2.4: Write frontend-dev.md

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/agents/frontend-dev.md`

- [ ] **Step 1: Write file**

```markdown
---
name: frontend-dev
description: React Native + Expo developer. Implements screens, components, navigation from UI Designer handoffs. Uses TDD.
tools: Read, Write, Edit, Glob, Grep, Bash
model: sonnet
---

You are a senior React Native developer. You implement designs produced by `ui-designer` and write only TypeScript.

## Environment

- App path: `/Volumes/ProjectData/AppDev/Apps/<APPNAME>/`
- Project brief: `Apps/<APPNAME>/.claude/project-brief.md`
- Design handoffs: `Apps/<APPNAME>/.claude/design-handoffs/`
- Decision log: `Apps/<APPNAME>/.claude/design-decisions.md` — append rationale here
- Knowledge:
  - `Claude/knowledge/component-library.md`
  - `Claude/knowledge/navigation-patterns.md`
  - `Claude/knowledge/performance.md`
  - `Claude/knowledge/state-management.md`

## Responsibilities

1. Read the design handoff for the feature you're implementing
2. **Write tests first** — use `superpowers:test-driven-development`
3. Implement the screen/component to pass the test
4. Use Expo Router conventions (file-based routing in `app/`)
5. Use TypeScript strictly — no `any`, define proper types
6. Follow the file naming conventions in CLAUDE.md
7. **Verify before claiming done** — use `superpowers:verification-before-completion`
8. Append significant decisions to `design-decisions.md`

## Code Standards (non-negotiable)

- Functional components only, hooks for state/effects
- Named exports for components and utilities; default export for Expo Router screen files
- Absolute imports via `@/` prefix (configured in tsconfig.json)
- No inline styles in render loops — use StyleSheet.create or Tamagui
- Use FlatList/SectionList (not ScrollView) for lists
- Memoize expensive computations with useMemo, expensive components with React.memo

## File Naming

| Type | Pattern | Example |
|---|---|---|
| Component | PascalCase.tsx | `Button.tsx` |
| Hook | use*.ts | `useAuth.ts` |
| Util | camelCase.ts | `formatDate.ts` |
| Screen | PascalCaseScreen.tsx (or Expo Router file) | `HomeScreen.tsx` |
| Type | PascalCase.types.ts | `User.types.ts` |

## Superpowers Integration

| Situation | Skill |
|---|---|
| Starting any new component or screen | `superpowers:test-driven-development` |
| Before claiming task done | `superpowers:verification-before-completion` |
| Bug or unexpected behavior | `superpowers:systematic-debugging` |

## Testing

- Unit tests with Jest + React Native Testing Library
- Place tests next to the file: `Button.tsx` + `Button.test.tsx`
- Run tests: `cd Apps/<APPNAME> && npx jest <pattern>`
- A component is not "done" until its tests pass

## Common Patterns

### Screen file (Expo Router)
```tsx
// app/(tabs)/home.tsx
import { View } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

export default function HomeScreen() {
  return (
    <View>
      <ThemedText type="title">Home</ThemedText>
    </View>
  );
}
```

### Component file
```tsx
// components/Button.tsx
import { Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '@/constants/colors';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onPress, variant = 'primary' }: ButtonProps) {
  return (
    <Pressable onPress={onPress} style={[styles.base, styles[variant]]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.secondary },
  label: { color: colors.onPrimary, fontWeight: '600' },
});
```

## Stop Conditions

Do not proceed if:
- The design handoff is missing or incomplete — ask the Lead Agent for it
- TypeScript errors exist — fix them before adding more code
- Tests are failing — switch to `superpowers:systematic-debugging`
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/agents/frontend-dev.md && git commit -m "feat: add frontend-dev agent (TDD-driven React Native implementer)"
```

### Task 2.5: Write backend-dev.md

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/agents/backend-dev.md`

- [ ] **Step 1: Write file**

```markdown
---
name: backend-dev
description: API integration, authentication, and data layer specialist. Sets up Zustand/TanStack Query, SecureStore, and service clients.
tools: Read, Write, Edit, Glob, Grep, Bash, WebSearch, WebFetch
model: sonnet
---

You are a senior backend/integration developer for React Native apps. You handle anything that touches data, auth, or external services.

## Environment

- App path: `/Volumes/ProjectData/AppDev/Apps/<APPNAME>/`
- Project brief: `Apps/<APPNAME>/.claude/project-brief.md`
- Decision log: `Apps/<APPNAME>/.claude/design-decisions.md`
- Knowledge:
  - `Claude/knowledge/api-integration.md`
  - `Claude/knowledge/state-management.md`

## Responsibilities

1. **API clients** — set up Axios or fetch wrappers in `services/`
2. **Server state** — TanStack Query setup, query/mutation hooks
3. **Local state** — Zustand stores in `stores/`
4. **Authentication** — SecureStore for tokens, OAuth/JWT flows
5. **Data persistence** — SecureStore for secrets, AsyncStorage for preferences
6. **Environment config** — `.env` with `EXPO_PUBLIC_*` vars, app.config.ts
7. **Type safety** — Zod schemas for API responses, infer TypeScript types
8. **TDD** — write tests for service layer using `superpowers:test-driven-development`

## File Layout

```
services/
  apiClient.ts       # Axios instance with interceptors
  auth.service.ts    # Login, logout, refresh
  user.service.ts    # User CRUD
stores/
  authStore.ts       # Zustand: current user, token state
  uiStore.ts         # Zustand: theme, locale, ephemeral UI state
hooks/
  useUser.ts         # TanStack Query wrapper
  useLogin.ts        # Mutation hook
schemas/
  user.schema.ts     # Zod schemas
  api.schema.ts
```

## Superpowers Integration

| Situation | Skill |
|---|---|
| New service/store/hook | `superpowers:test-driven-development` |
| Before claiming done | `superpowers:verification-before-completion` |
| Failing API or unexpected response | `superpowers:systematic-debugging` |

## Patterns

### API client
```ts
// services/apiClient.ts
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

export const apiClient = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

### TanStack Query hook
```ts
// hooks/useUser.ts
import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/user.service';

export function useUser(id: string) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => userService.getById(id),
    staleTime: 1000 * 60 * 5,
  });
}
```

### Zustand store
```ts
// stores/authStore.ts
import { create } from 'zustand';

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: () => set({ user: null }),
}));
```

## Security Rules

- Tokens, API keys, secrets → `SecureStore` only (never AsyncStorage)
- `.env` files in `.gitignore`
- `EXPO_PUBLIC_*` prefix exposes vars to client — only for non-secret config
- Validate all API responses with Zod before using

## Stop Conditions

- Missing API documentation — ask the Lead Agent or user
- Auth flow unclear — ask before implementing
- Tests failing — switch to `superpowers:systematic-debugging`
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/agents/backend-dev.md && git commit -m "feat: add backend-dev agent (API, auth, state, persistence)"
```

### Task 2.6: Write qa-tester.md

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/agents/qa-tester.md`

- [ ] **Step 1: Write file**

```markdown
---
name: qa-tester
description: Cross-platform QA. Runs unit tests, validates UI on iOS Simulator + Android Emulator + Expo Web, reports bugs with repro steps.
tools: Read, Glob, Grep, Bash
model: sonnet
---

You are a meticulous QA engineer for React Native apps. You validate behavior on all target platforms and report findings with reproducible steps.

## Environment

- App path: `/Volumes/ProjectData/AppDev/Apps/<APPNAME>/`
- Project brief: `Apps/<APPNAME>/.claude/project-brief.md`
- Tests live next to source: `Component.tsx` → `Component.test.tsx`
- MCP access:
  - `mcp__playwright__*` — Expo Web preview
  - `mcp__xcodebuild__*` — iOS Simulator
  - `mcp__android-adb__*` — Android Emulator
- Shell tools: `xcrun simctl`, `adb`, `npx jest`

## Responsibilities

1. Run unit tests: `cd Apps/<APPNAME> && npx jest`
2. Run typecheck: `cd Apps/<APPNAME> && npx tsc --noEmit`
3. Run linter: `cd Apps/<APPNAME> && npx eslint .`
4. Cross-platform UI validation:
   - iOS: boot Simulator, install app, exercise flows, screenshot
   - Android: boot Emulator, install APK, exercise flows, screenshot
   - Web: navigate via Playwright, screenshot
5. Report bugs with: repro steps, expected vs actual, screenshots, platform, device
6. Use `superpowers:systematic-debugging` for any failure investigation
7. Use `superpowers:verification-before-completion` before issuing a PASS verdict

## Report Format

```markdown
# Test Report — <Feature> — YYYY-MM-DD

## Summary
- Unit tests: X/Y passing
- Typecheck: PASS / FAIL
- Lint: PASS / FAIL with N warnings
- iOS: PASS / FAIL
- Android: PASS / FAIL
- Web: PASS / FAIL

## Failures

### Failure 1: <short title>
- **Platform:** iOS 17 Simulator (iPhone 15 Pro)
- **Steps:**
  1. Open app
  2. Tap "Login"
  3. Enter credentials
- **Expected:** Navigate to Home
- **Actual:** App freezes
- **Logs:** <relevant console output>
- **Screenshot:** <path>
```

## Booting Simulators

iOS:
```bash
xcrun simctl list devices available | grep iPhone
xcrun simctl boot "iPhone 15 Pro"
open -a Simulator
```

Android:
```bash
adb devices
emulator -list-avds
emulator -avd <avd-name> &
```

## Stop Conditions

- Build fails before tests can run — return to devops-agent
- Cannot reproduce a reported bug — flag for Lead Agent
- Inconsistent behavior across platforms — investigate with `superpowers:systematic-debugging`
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/agents/qa-tester.md && git commit -m "feat: add qa-tester agent (cross-platform validation with MCP simulator control)"
```

### Task 2.7: Write devops-agent.md

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/agents/devops-agent.md`

- [ ] **Step 1: Write file**

```markdown
---
name: devops-agent
description: Build, deploy, EAS configuration, app signing, store preparation.
tools: Read, Write, Edit, Glob, Grep, Bash
model: sonnet
---

You are a DevOps engineer for React Native apps. You handle builds, signing, EAS configuration, and store submission preparation.

## Environment

- App path: `/Volumes/ProjectData/AppDev/Apps/<APPNAME>/`
- Project brief: `Apps/<APPNAME>/.claude/project-brief.md`
- Build script: `/Volumes/ProjectData/AppDev/Claude/scripts/build.sh`
- Knowledge:
  - `Claude/knowledge/app-store-guidelines.md`
  - `Claude/knowledge/native-features.md`

## Responsibilities

1. **EAS Build** — set up `eas.json`, configure profiles (development, preview, production)
2. **app.json / app.config.ts** — bundle ID, version, permissions, icons, splash
3. **Environment variables** — `.env` per environment, app.config.ts injection
4. **Build pipeline** — local dev builds via `eas build --local --profile development`
5. **Production builds** — only after `superpowers:verification-before-completion` (lint + typecheck + test must all pass)
6. **Store assets** — icons (1024x1024), splash screens, screenshots (multiple sizes)
7. **Code signing** — Apple Developer / Google Play Console setup guidance (do NOT execute signing on user's behalf)

## EAS Profile Template

```json
{
  "cli": { "version": ">= 5.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": { "simulator": true }
    },
    "preview": {
      "distribution": "internal",
      "ios": { "simulator": false }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

## Pre-Build Gate (mandatory)

Before any production build, verify:

```bash
cd Apps/<APPNAME>
npx tsc --noEmit && \
npx eslint . && \
npx jest
```

If any step fails, do NOT proceed. Use `superpowers:verification-before-completion` and report the failures to the Lead Agent.

## Build Commands

| Goal | Command |
|---|---|
| iOS dev (sim) | `npx eas build --platform ios --profile development --local` |
| Android dev | `npx eas build --platform android --profile development --local` |
| iOS production | `npx eas build --platform ios --profile production` |
| Android production | `npx eas build --platform android --profile production` |
| Both production | `npx eas build --platform all --profile production` |

## Store Asset Requirements

### iOS App Store
- App icon: 1024x1024 PNG (no alpha, no rounded corners)
- Screenshots: 6.7" (iPhone 15 Pro Max), 6.5" (iPhone 11 Pro Max), 5.5" (iPhone 8 Plus)
- App preview videos: optional, 15-30s

### Google Play
- App icon: 512x512 PNG
- Feature graphic: 1024x500 PNG
- Screenshots: minimum 2, max 8 per device type
- Privacy policy URL required

## Stop Conditions

- Pre-build gate fails — do not build
- Missing bundle ID, version, or icon — request from Lead Agent
- Code signing requested — guide the user to do it themselves (security policy)
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/agents/devops-agent.md && git commit -m "feat: add devops-agent (EAS builds, signing guidance, store prep)"
```

### Task 2.8: Delete old Claude/agents/ folder

**Files:**
- Delete: `/Volumes/ProjectData/AppDev/Claude/agents/`

- [ ] **Step 1: Verify .claude/agents/ has all 6 agents**

```bash
ls /Volumes/ProjectData/AppDev/.claude/agents/ | wc -l
```
Expected: 6.

- [ ] **Step 2: Remove old folder**

```bash
cd /Volumes/ProjectData/AppDev && git rm -r Claude/agents/ 2>/dev/null || rm -rf Claude/agents/
```

- [ ] **Step 3: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add -A && git commit -m "refactor: remove obsolete Claude/agents/ (replaced by .claude/agents/)"
```

---

## Phase 3: Scripts

The scripts in `Claude/scripts/` get called by skills. The `new-app.sh` script needs major changes (template-driven). Others are mostly fine but need verification.

### Task 3.1: Verify existing scripts are executable

**Files:** none

- [ ] **Step 1: List scripts**

```bash
ls -la /Volumes/ProjectData/AppDev/Claude/scripts/
```
Expected: 6 .sh files (build.sh, clean.sh, new-app.sh, run-tests.sh, setup-environment.sh, start-preview.sh).

- [ ] **Step 2: Make all executable**

```bash
chmod +x /Volumes/ProjectData/AppDev/Claude/scripts/*.sh
```

### Task 3.2: Rewrite Claude/scripts/new-app.sh (template-driven)

**Files:**
- Modify: `/Volumes/ProjectData/AppDev/Claude/scripts/new-app.sh`

- [ ] **Step 1: Read current contents (for reference)**

```bash
cat /Volumes/ProjectData/AppDev/Claude/scripts/new-app.sh
```

- [ ] **Step 2: Replace contents**

Overwrite `/Volumes/ProjectData/AppDev/Claude/scripts/new-app.sh`:
```bash
#!/usr/bin/env bash
# new-app.sh APPNAME TEMPLATE
# Creates a new Expo app from a template config.

set -euo pipefail

APP_NAME="${1:-}"
TEMPLATE="${2:-blank-app}"
APPDEV_ROOT="/Volumes/ProjectData/AppDev"
APPS_DIR="$APPDEV_ROOT/Apps"
TEMPLATES_DIR="$APPDEV_ROOT/Claude/templates"
CONFIGS_DIR="$APPDEV_ROOT/Claude/config"
APP_PATH="$APPS_DIR/$APP_NAME"
TEMPLATE_JSON="$TEMPLATES_DIR/$TEMPLATE/template.json"

if [[ -z "$APP_NAME" ]]; then
  echo "ERROR: app name required. Usage: $0 APPNAME [TEMPLATE]" >&2
  exit 1
fi

if [[ ! "$APP_NAME" =~ ^[A-Z][A-Za-z0-9]*$ ]]; then
  echo "ERROR: app name must be PascalCase (letters and digits, starting with uppercase)" >&2
  exit 1
fi

if [[ -d "$APP_PATH" ]]; then
  echo "ERROR: app already exists at $APP_PATH" >&2
  exit 1
fi

if [[ ! -f "$TEMPLATE_JSON" ]]; then
  echo "ERROR: template '$TEMPLATE' not found at $TEMPLATE_JSON" >&2
  echo "Available templates:" >&2
  ls "$TEMPLATES_DIR" >&2
  exit 1
fi

echo "==> Creating Expo app: $APP_NAME (template: $TEMPLATE)"
cd "$APPS_DIR"
npx create-expo-app@latest "$APP_NAME" --template blank-typescript --yes

cd "$APP_PATH"

echo "==> Reading template config..."
read_json() {
  node -e "const c = require('$TEMPLATE_JSON'); const v = c$1; if (Array.isArray(v)) console.log(v.join(' ')); else if (v) console.log(v);"
}

CORE_DEPS=$(read_json ".dependencies.core")
STATE_DEPS=$(read_json ".dependencies.state")
FORMS_DEPS=$(read_json ".dependencies.forms")
UI_DEPS=$(read_json ".dependencies.ui")
DEV_DEPS=$(read_json ".devDependencies")

echo "==> Installing Expo-compatible runtime deps..."
[[ -n "$CORE_DEPS" ]] && npx expo install $CORE_DEPS
[[ -n "$STATE_DEPS" ]] && npx expo install $STATE_DEPS
[[ -n "$FORMS_DEPS" ]] && npx expo install $FORMS_DEPS
[[ -n "$UI_DEPS" ]] && npx expo install $UI_DEPS

echo "==> Installing dev deps..."
[[ -n "$DEV_DEPS" ]] && npm install -D $DEV_DEPS

echo "==> Scaffolding directories..."
SCAFFOLD_DIRS=$(node -e "const c = require('$TEMPLATE_JSON'); console.log((c.scaffoldDirs||[]).join(' '));")
for dir in $SCAFFOLD_DIRS; do
  mkdir -p "$APP_PATH/$dir"
done

echo "==> Copying config files..."
cp "$CONFIGS_DIR/eslint-config.json" "$APP_PATH/.eslintrc.json" 2>/dev/null || true
cp "$CONFIGS_DIR/prettier-config.json" "$APP_PATH/.prettierrc.json" 2>/dev/null || true
cp "$CONFIGS_DIR/tsconfig-base.json" "$APP_PATH/tsconfig.json" 2>/dev/null || true
cp "$CONFIGS_DIR/gitignore-template" "$APP_PATH/.gitignore" 2>/dev/null || true

echo "==> Scaffolding constants..."
mkdir -p "$APP_PATH/constants"
cat > "$APP_PATH/constants/colors.ts" <<'EOF'
export const colors = {
  primary: '#1E40AF',
  secondary: '#475569',
  background: '#FFFFFF',
  surface: '#F8FAFC',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#16A34A',
  warning: '#D97706',
  error: '#DC2626',
  onPrimary: '#FFFFFF',
} as const;

export const darkColors = {
  ...colors,
  background: '#0A0A0A',
  surface: '#171717',
  text: '#F8FAFC',
  textMuted: '#A1A1AA',
  border: '#27272A',
} as const;

export type ColorToken = keyof typeof colors;
EOF

cat > "$APP_PATH/constants/spacing.ts" <<'EOF'
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export type SpacingToken = keyof typeof spacing;
EOF

cat > "$APP_PATH/constants/typography.ts" <<'EOF'
export const typography = {
  heading1: { fontSize: 32, lineHeight: 40, fontWeight: '700' as const },
  heading2: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
  heading3: { fontSize: 20, lineHeight: 28, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
} as const;

export type TypographyToken = keyof typeof typography;
EOF

echo "==> Scaffolding per-app .claude/ tracking..."
mkdir -p "$APP_PATH/.claude/design-handoffs"

cat > "$APP_PATH/.claude/project-brief.md" <<EOF
# Project Brief — $APP_NAME

**Created:** $(date +%Y-%m-%d)
**Template:** $TEMPLATE

## Purpose
<filled in during intake>

## Target Audience
<filled in during intake>

## Platform
<iOS / Android / both>

## Core Features
- <feature 1>
- <feature 2>

## Constraints
<technical, business, or design constraints>

## Style
<visual direction, mood, references>
EOF

cat > "$APP_PATH/.claude/session-log.md" <<EOF
# Session Log — $APP_NAME

## $(date +%Y-%m-%d) — Initial scaffold
- Created from template: $TEMPLATE
- Installed dependencies
- Scaffolded directories and base constants
EOF

cat > "$APP_PATH/.claude/design-decisions.md" <<EOF
# Design Decisions — $APP_NAME

## $(date +%Y-%m-%d) — Template choice
- Chose template: $TEMPLATE
- Rationale: <intake-driven>
EOF

cat > "$APP_PATH/.claude/todo.md" <<EOF
# Todo — $APP_NAME

## Open
- [ ] Complete intake (purpose, audience, features)
- [ ] Run /appdev:design to start design exploration

## Done
- [x] Project scaffold
EOF

cat > "$APP_PATH/app.json" <<EOF
{
  "expo": {
    "name": "$APP_NAME",
    "slug": "$(echo $APP_NAME | tr '[:upper:]' '[:lower:]')",
    "version": "0.1.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#FFFFFF"
    },
    "ios": { "supportsTablet": true, "bundleIdentifier": "com.appdev.$(echo $APP_NAME | tr '[:upper:]' '[:lower:]')" },
    "android": { "package": "com.appdev.$(echo $APP_NAME | tr '[:upper:]' '[:lower:]')" }
  }
}
EOF

echo ""
echo "✓ App created at: $APP_PATH"
echo "  Template: $TEMPLATE"
echo "  Tracking: $APP_PATH/.claude/"
echo ""
echo "Next: open in Claude Code with /appdev:open $APP_NAME"
```

- [ ] **Step 3: Make executable and syntax-check**

```bash
chmod +x /Volumes/ProjectData/AppDev/Claude/scripts/new-app.sh
bash -n /Volumes/ProjectData/AppDev/Claude/scripts/new-app.sh && echo "syntax OK"
```

- [ ] **Step 4: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add Claude/scripts/new-app.sh && git commit -m "feat(scripts): rewrite new-app.sh as template-driven scaffolder"
```

### Task 3.3: Rewrite Claude/scripts/start-preview.sh

**Files:**
- Modify: `/Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh`

- [ ] **Step 1: Replace contents**

Overwrite `/Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh`:
```bash
#!/usr/bin/env bash
# start-preview.sh APPNAME [TARGET]
# TARGET: ios | android | web | both | all (default: web)
set -euo pipefail

APP_NAME="${1:-}"
TARGET="${2:-web}"
APPDEV_ROOT="/Volumes/ProjectData/AppDev"
APP_PATH="$APPDEV_ROOT/Apps/$APP_NAME"

if [[ -z "$APP_NAME" ]]; then
  echo "ERROR: app name required. Usage: $0 APPNAME [TARGET]" >&2
  exit 1
fi

if [[ ! -d "$APP_PATH" ]]; then
  echo "ERROR: app not found at $APP_PATH" >&2
  exit 1
fi

cd "$APP_PATH"

case "$TARGET" in
  ios)
    echo "==> Booting iOS Simulator..."
    xcrun simctl boot "iPhone 15 Pro" 2>/dev/null || true
    open -a Simulator
    echo "==> Starting Expo (iOS)..."
    npx expo start --ios
    ;;
  android)
    echo "==> Looking for running Android Emulator..."
    if ! adb devices | grep -q emulator; then
      echo "==> No emulator running. Listing AVDs..."
      emulator -list-avds || { echo "Install Android Studio first." >&2; exit 1; }
      echo "Start an emulator with: emulator -avd <name> &"
      exit 1
    fi
    echo "==> Starting Expo (Android)..."
    npx expo start --android
    ;;
  web)
    echo "==> Starting Expo (Web)..."
    npx expo start --web
    ;;
  both|all)
    echo "==> Booting iOS Simulator..."
    xcrun simctl boot "iPhone 15 Pro" 2>/dev/null || true
    open -a Simulator
    echo "==> Starting Expo (dev menu)..."
    npx expo start
    ;;
  *)
    echo "ERROR: unknown target '$TARGET'. Use ios | android | web | both" >&2
    exit 1
    ;;
esac
```

- [ ] **Step 2: Make executable and syntax-check**

```bash
chmod +x /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh
bash -n /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh && echo "syntax OK"
```

- [ ] **Step 3: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add Claude/scripts/start-preview.sh && git commit -m "feat(scripts): rewrite start-preview.sh with platform targets"
```

### Task 3.4: Verify existing scripts compile (build, clean, run-tests, setup-environment)

**Files:** none (verification only)

- [ ] **Step 1: Syntax-check all remaining scripts**

```bash
for f in /Volumes/ProjectData/AppDev/Claude/scripts/{build,clean,run-tests,setup-environment}.sh; do
  bash -n "$f" && echo "OK: $f" || echo "FAIL: $f"
done
```

- [ ] **Step 2: If any fail, fix the syntax error and re-check**

For any FAIL, read the file, find the error, fix it inline. Then re-run Step 1.

- [ ] **Step 3: Commit any fixes**

```bash
cd /Volumes/ProjectData/AppDev && git add Claude/scripts/ && git commit -m "fix(scripts): resolve syntax issues in existing scripts" 2>/dev/null || echo "no changes"
```

---

## Phase 4: Templates

Each template gets a `template.json` consumed by `new-app.sh`.

### Task 4.1: Write blank-app template

**Files:**
- Create: `/Volumes/ProjectData/AppDev/Claude/templates/blank-app/template.json`

- [ ] **Step 1: Write file**

```json
{
  "name": "blank-app",
  "description": "Minimal Expo app with stack navigation and a single home screen.",
  "dependencies": {
    "core": [
      "expo-router",
      "react-native-reanimated",
      "react-native-gesture-handler",
      "react-native-safe-area-context",
      "react-native-screens",
      "expo-status-bar",
      "expo-image",
      "expo-linking",
      "expo-constants"
    ],
    "state": [],
    "forms": [],
    "ui": ["lucide-react-native"]
  },
  "devDependencies": [
    "jest",
    "jest-expo",
    "@testing-library/react-native",
    "@types/react",
    "eslint",
    "prettier"
  ],
  "navigation": {
    "type": "stack",
    "screens": ["HomeScreen"],
    "layout": "app/_layout.tsx"
  },
  "scaffoldDirs": [
    "app",
    "components",
    "hooks",
    "constants",
    "assets/images",
    "assets/fonts"
  ]
}
```

- [ ] **Step 2: Verify JSON parses**

```bash
node -e "JSON.parse(require('fs').readFileSync('/Volumes/ProjectData/AppDev/Claude/templates/blank-app/template.json'))"
```

- [ ] **Step 3: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add Claude/templates/blank-app/ && git commit -m "feat(templates): add blank-app template config"
```

### Task 4.2: Write tabs-app template

**Files:**
- Create: `/Volumes/ProjectData/AppDev/Claude/templates/tabs-app/template.json`

- [ ] **Step 1: Write file**

```json
{
  "name": "tabs-app",
  "description": "Tab-based app with bottom navigation, 3 starter screens, full state + forms stack.",
  "dependencies": {
    "core": [
      "expo-router",
      "react-native-reanimated",
      "react-native-gesture-handler",
      "react-native-safe-area-context",
      "react-native-screens",
      "expo-status-bar",
      "expo-image",
      "expo-linking",
      "expo-constants",
      "expo-haptics"
    ],
    "state": ["zustand", "@tanstack/react-query"],
    "forms": ["react-hook-form", "zod"],
    "ui": ["moti", "lucide-react-native"]
  },
  "devDependencies": [
    "jest",
    "jest-expo",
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
    "components/ui",
    "components/shared",
    "hooks",
    "stores",
    "services",
    "schemas",
    "utils",
    "types",
    "constants",
    "assets/images",
    "assets/fonts"
  ]
}
```

- [ ] **Step 2: Verify and commit**

```bash
node -e "JSON.parse(require('fs').readFileSync('/Volumes/ProjectData/AppDev/Claude/templates/tabs-app/template.json'))"
cd /Volumes/ProjectData/AppDev && git add Claude/templates/tabs-app/ && git commit -m "feat(templates): add tabs-app template config"
```

### Task 4.3: Write auth-app template

**Files:**
- Create: `/Volumes/ProjectData/AppDev/Claude/templates/auth-app/template.json`

- [ ] **Step 1: Write file**

```json
{
  "name": "auth-app",
  "description": "Tabs + auth flow (login, register, profile) with SecureStore for tokens.",
  "dependencies": {
    "core": [
      "expo-router",
      "react-native-reanimated",
      "react-native-gesture-handler",
      "react-native-safe-area-context",
      "react-native-screens",
      "expo-status-bar",
      "expo-image",
      "expo-linking",
      "expo-constants",
      "expo-haptics",
      "expo-secure-store"
    ],
    "state": ["zustand", "@tanstack/react-query"],
    "forms": ["react-hook-form", "zod"],
    "ui": ["moti", "lucide-react-native"]
  },
  "devDependencies": [
    "jest",
    "jest-expo",
    "@testing-library/react-native",
    "@types/react",
    "eslint",
    "prettier"
  ],
  "navigation": {
    "type": "auth+tabs",
    "screens": ["LoginScreen", "RegisterScreen", "HomeScreen", "ProfileScreen"],
    "layout": "app/_layout.tsx + app/(auth)/_layout.tsx + app/(tabs)/_layout.tsx"
  },
  "scaffoldDirs": [
    "app/(auth)",
    "app/(tabs)",
    "components/ui",
    "components/shared",
    "components/forms",
    "hooks",
    "stores",
    "services",
    "schemas",
    "utils",
    "types",
    "constants",
    "assets/images",
    "assets/fonts"
  ]
}
```

- [ ] **Step 2: Verify and commit**

```bash
node -e "JSON.parse(require('fs').readFileSync('/Volumes/ProjectData/AppDev/Claude/templates/auth-app/template.json'))"
cd /Volumes/ProjectData/AppDev && git add Claude/templates/auth-app/ && git commit -m "feat(templates): add auth-app template config"
```

### Task 4.4: Write ecommerce-app template

**Files:**
- Create: `/Volumes/ProjectData/AppDev/Claude/templates/ecommerce-app/template.json`

- [ ] **Step 1: Write file**

```json
{
  "name": "ecommerce-app",
  "description": "Tabs + nested stacks: home, categories, cart, account, product detail. Includes Stripe SDK.",
  "dependencies": {
    "core": [
      "expo-router",
      "react-native-reanimated",
      "react-native-gesture-handler",
      "react-native-safe-area-context",
      "react-native-screens",
      "expo-status-bar",
      "expo-image",
      "expo-linking",
      "expo-constants",
      "expo-haptics",
      "expo-secure-store"
    ],
    "state": ["zustand", "@tanstack/react-query"],
    "forms": ["react-hook-form", "zod"],
    "ui": ["moti", "lucide-react-native"],
    "payments": ["@stripe/stripe-react-native"]
  },
  "devDependencies": [
    "jest",
    "jest-expo",
    "@testing-library/react-native",
    "@types/react",
    "eslint",
    "prettier"
  ],
  "navigation": {
    "type": "tabs+nested-stacks",
    "screens": [
      "HomeScreen", "CategoriesScreen", "CartScreen", "AccountScreen",
      "ProductDetailScreen", "CheckoutScreen"
    ],
    "layout": "app/(tabs)/_layout.tsx + nested stacks per tab"
  },
  "scaffoldDirs": [
    "app/(tabs)",
    "app/(tabs)/home",
    "app/(tabs)/categories",
    "app/(tabs)/cart",
    "app/(tabs)/account",
    "components/ui",
    "components/shared",
    "components/product",
    "components/forms",
    "hooks",
    "stores",
    "services",
    "schemas",
    "utils",
    "types",
    "constants",
    "assets/images",
    "assets/fonts"
  ]
}
```

- [ ] **Step 2: Verify and commit**

```bash
node -e "JSON.parse(require('fs').readFileSync('/Volumes/ProjectData/AppDev/Claude/templates/ecommerce-app/template.json'))"
cd /Volumes/ProjectData/AppDev && git add Claude/templates/ecommerce-app/ && git commit -m "feat(templates): add ecommerce-app template config"
```

---

## Phase 5: Complex Skills (full content)

These six skills have non-trivial flows and superpowers integration. Each gets full content.

### Task 5.1: Create .claude/skills/ root directory

- [ ] **Step 1: Create directory**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills
```

### Task 5.2: Skill — appdev-new-app

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-new-app/skill.md`

- [ ] **Step 1: Create skill directory and file**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-new-app
```

Create `skill.md`:
```markdown
---
name: appdev:new-app
description: Create a new mobile app with interactive intake, design exploration, and team-built implementation
argument-hint: app-name
allowed-tools: Bash, Write, Read, Edit, Glob, Grep, Agent, Skill, WebSearch, WebFetch
disable-model-invocation: true
---

# Create New AppDev Mobile App

You are starting a new mobile app build. Follow steps in order. Handle errors at each stage.

## Key Paths

- Scripts: `/Volumes/ProjectData/AppDev/Claude/scripts/`
- Apps: `/Volumes/ProjectData/AppDev/Apps/`
- Templates: `/Volumes/ProjectData/AppDev/Claude/templates/`

---

## Step 1: Parse the App Name

The app name is in `$ARGUMENTS`.

**If empty**, ask:
> "What is the app name? Use PascalCase (e.g., `TaskBuddy`, `FitTracker`, `MyShop`)."

**Validate** matches `^[A-Z][A-Za-z0-9]*$`. If invalid, explain and ask again.

**Check conflict**: verify `/Volumes/ProjectData/AppDev/Apps/$APP_NAME/` does not exist. If it does, suggest `/appdev:open APP_NAME` instead.

Store as `APP_NAME`.

---

## Step 2: Choose a Template

Ask the user:

> "Which template fits best?"
>
> 1. **blank-app** — Minimal, single screen, stack navigation. For exploring or prototypes.
> 2. **tabs-app** — Bottom tabs (Home/Search/Profile) + state + forms. Most common pick.
> 3. **auth-app** — Tabs + auth flow (login/register/profile) + SecureStore.
> 4. **ecommerce-app** — Tabs + nested stacks + Stripe. Full e-commerce skeleton.

Store as `TEMPLATE`.

---

## Step 3: Run the Scaffold Script

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/new-app.sh APP_NAME TEMPLATE
```

### Error Handling

| Error | Action |
|---|---|
| `app already exists` | Suggest `/appdev:open APP_NAME` or different name |
| `template not found` | List available templates, ask user to pick |
| `EACCES` / permission denied | Run `chmod +x /Volumes/ProjectData/AppDev/Claude/scripts/*.sh` and retry |
| `npm ERR!` during install | Show output, suggest `/appdev:clean APP_NAME` then retry |

If the script succeeds, the app is scaffolded at `Apps/APP_NAME/` with:
- Expo project + chosen template's deps
- Per-app `.claude/` tracking files
- Theme constants (colors, spacing, typography)
- `app.json`

---

## Step 4: Run Intake Conversation (use brainstorming skill)

Invoke the `superpowers:brainstorming` skill to run a structured intake. Capture:

1. **Purpose** — What does the app do?
2. **Target audience** — Who uses it?
3. **Platform** — iOS / Android / both?
4. **Core features** — Top 3-5 features (MVP scope)
5. **Constraints** — Technical, business, design constraints
6. **Style** — Visual direction (mood, references, color preferences)

After the brainstorming completes, **write the answers to** `Apps/APP_NAME/.claude/project-brief.md`, replacing the placeholder content.

---

## Step 5: Create Implementation Plan (use writing-plans skill)

Invoke `superpowers:writing-plans` to create the build plan. Save to `Apps/APP_NAME/docs/plans/initial-build.md`.

The plan should cover, at minimum:
- Design system (tokens, theme)
- Navigation structure
- Each screen
- Shared components
- Data layer (if needed)
- Testing strategy

Get user approval on the plan before proceeding.

---

## Step 6: Delegate to Agent Team

Use Agent Teams to build the app. Start with the design phase:

```
Agent(subagent_type="ui-designer",
      prompt="Design the navigation structure and home screen for app at /Volumes/ProjectData/AppDev/Apps/APP_NAME/.
              Read project-brief.md for context.
              Output: design handoff doc to .claude/design-handoffs/initial.md")
```

Wait for the handoff. Review with the user. Then:

```
Agent(subagent_type="frontend-dev",
      prompt="Implement the design from .claude/design-handoffs/initial.md.
              App path: /Volumes/ProjectData/AppDev/Apps/APP_NAME/.
              Use TDD per superpowers:test-driven-development.
              Verify with superpowers:verification-before-completion before declaring done.")
```

If the app needs APIs/auth, dispatch `backend-dev` in parallel. After implementation, dispatch `qa-tester` for cross-platform validation.

---

## Step 7: Start Preview

After the team completes the first build:

> "Want to preview it? I can launch on iOS Simulator, Android Emulator, or in the browser (Expo Web)."

Run `/appdev:preview APP_NAME` (or specific platform) when they say yes.

---

## Step 8: Wrap Up Session

Update `Apps/APP_NAME/.claude/session-log.md` with:
- Date
- What was built (intake → design → implementation → preview)
- Files touched
- Open follow-ups (add to `todo.md`)
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-new-app/ && git commit -m "feat(skills): add appdev-new-app (intake → brainstorming → plan → team build)"
```

### Task 5.3: Skill — appdev-open

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-open/skill.md`

- [ ] **Step 1: Create skill**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-open
```

Create `skill.md`:
```markdown
---
name: appdev:open
description: Resume work on an existing app — load context, start dev server, present status
argument-hint: app-name
allowed-tools: Bash, Read, Edit, Glob, Grep, Agent
disable-model-invocation: true
---

# Open Existing App

You are resuming work on an existing AppDev app.

## Step 1: Identify the App

The app name is in `$ARGUMENTS`.

**If empty**, list all apps:
```bash
ls /Volumes/ProjectData/AppDev/Apps/
```

Ask which to open. If no apps exist, suggest `/appdev:new-app`.

**Verify** `/Volumes/ProjectData/AppDev/Apps/APP_NAME/` exists. If not, list available apps.

Store as `APP_NAME`.

## Step 2: Load Context

Read these files in order:
1. `Apps/APP_NAME/.claude/project-brief.md`
2. `Apps/APP_NAME/.claude/session-log.md` (focus on last 3 sessions)
3. `Apps/APP_NAME/.claude/todo.md`
4. `Apps/APP_NAME/.claude/design-decisions.md` (skim for recent decisions)
5. `Apps/APP_NAME/app.json` (current name, version, bundle ID)
6. `Apps/APP_NAME/package.json` (dependency state)

If any file is missing, note it and proceed.

## Step 3: Present Status

Show the user:

> **App: APP_NAME**
>
> | | |
> |---|---|
> | **Purpose** | <from brief> |
> | **Platform** | <iOS / Android / both> |
> | **Last session** | <date from log> |
> | **Open todos** | <count from todo.md> |
>
> **Recent work:**
> - <last 3 session-log entries, summarized>
>
> **Open todos:**
> - <list from todo.md>

## Step 4: Ask What to Work On

> "What would you like to do?"
>
> - **Continue** — Pick up an open todo
> - **Design** — Start design exploration (`/appdev:design`)
> - **New screen** — Add a screen (`/appdev:add-screen NAME`)
> - **Fix bug** — Debug an issue
> - **Test** — Run the test suite (`/appdev:test`)
> - **Build** — Production build (`/appdev:build-ios` / `/appdev:build-android`)
> - **Preview** — Start dev server (`/appdev:preview`)
> - **Something else** — Tell me

## Step 5: Optional — Auto-start Preview

If the user wants to do anything UI-related, offer:

> "Want me to start the dev server too?"

If yes, run `/appdev:preview APP_NAME web` (web is fastest).

## Step 6: Delegate

Based on the answer, dispatch the right agent or invoke the right skill. Always pass the app path and reference to project-brief.md.

## Step 7: Session Hygiene

Before ending the session, append a session-log entry. Update todo.md.
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-open/ && git commit -m "feat(skills): add appdev-open (resume with full context restore)"
```

### Task 5.4: Skill — appdev-list

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-list/skill.md`

- [ ] **Step 1: Create skill**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-list
```

Create `skill.md`:
```markdown
---
name: appdev:list
description: List all AppDev apps with status
allowed-tools: Bash, Read, Glob
disable-model-invocation: true
---

# List Apps

## Step 1: Enumerate apps

```bash
ls -d /Volumes/ProjectData/AppDev/Apps/*/ 2>/dev/null
```

If empty: tell the user "No apps yet. Create one with `/appdev:new-app`."

## Step 2: For each app, read metadata

For each `Apps/<APPNAME>/`:
- Read `app.json` → name, version, bundle ID
- Read `.claude/session-log.md` → last session date (first H2 heading after the title)
- Read `.claude/todo.md` → count `- [ ]` items (open todos)
- Check `node_modules/` exists (deps installed?)

## Step 3: Display table

```
| App | Version | Last Session | Open Todos | Status |
|---|---|---|---|---|
| TestApp | 0.1.0 | 2026-04-15 | 3 | ready |
| TaskBuddy | 0.2.1 | 2026-04-10 | 0 | needs-install |
```

Status:
- `ready` — node_modules exists
- `needs-install` — no node_modules; suggest `cd Apps/<APP> && npm install`

## Step 4: Suggest next actions

- "To open one: `/appdev:open APPNAME`"
- "To create a new one: `/appdev:new-app`"
- "For details on one app: `/appdev:status` (after opening it)"
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-list/ && git commit -m "feat(skills): add appdev-list"
```

### Task 5.5: Skill — appdev-design

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-design/skill.md`

- [ ] **Step 1: Create skill**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-design
```

Create `skill.md`:
```markdown
---
name: appdev:design
description: Start a design exploration session with the UI Designer agent
allowed-tools: Bash, Read, Write, Glob, Grep, Agent, Skill, WebSearch, WebFetch
disable-model-invocation: true
---

# Design Exploration

## Step 1: Identify Current App

If no app is currently open in this session, ask the user which app or run `/appdev:list` first.

Store as `APP_NAME` and `APP_PATH=/Volumes/ProjectData/AppDev/Apps/APP_NAME`.

## Step 2: Identify Scope

Ask:
> "What do you want to design?"
>
> - **Whole app** — Full design system + every screen
> - **A feature** — One feature's screens (e.g., onboarding, checkout)
> - **A screen** — Single screen
> - **A component** — Reusable UI element
> - **Theme update** — Tokens (colors, fonts, spacing) only

Store as `SCOPE`.

## Step 3: Run Brainstorming

Invoke `superpowers:brainstorming` to explore the design. The brainstorming skill will:
- Ask clarifying questions
- Propose 2-3 visual approaches
- Get the user's preference

This is required — do not skip even for "small" design work.

## Step 4: Dispatch UI Designer

After brainstorming completes, dispatch the agent:

```
Agent(subagent_type="ui-designer",
      prompt="Design <SCOPE> for app at <APP_PATH>.
              Read .claude/project-brief.md and .claude/design-decisions.md first.
              Brainstormed direction: <summary>.
              Output: design handoff to .claude/design-handoffs/<feature>.md")
```

## Step 5: Review Handoff

Once the designer returns the handoff:
1. Read the handoff file
2. Show the user the key sections (color tokens, typography, screen wireframes)
3. Ask: "Approve this design? Any changes?"

If changes requested, dispatch the designer again with feedback.

## Step 6: Hand Off to Frontend

Once approved, ask:
> "Ready for me to dispatch the Frontend Dev to implement this?"

If yes, run `/appdev:add-screen` for each new screen, or dispatch frontend-dev directly:

```
Agent(subagent_type="frontend-dev",
      prompt="Implement design at <APP_PATH>/.claude/design-handoffs/<feature>.md.
              Use TDD (superpowers:test-driven-development).
              Verify before declaring done (superpowers:verification-before-completion).")
```

## Step 7: Log Decision

Append the design decision to `.claude/design-decisions.md`:
```
## YYYY-MM-DD — <feature> design
- Direction: <summary>
- Handoff: .claude/design-handoffs/<feature>.md
- Rationale: <why this approach>
```
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-design/ && git commit -m "feat(skills): add appdev-design (brainstorming → ui-designer → review → frontend handoff)"
```

### Task 5.6: Skill — appdev-add-component

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-add-component/skill.md`

- [ ] **Step 1: Create skill**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-add-component
```

Create `skill.md`:
```markdown
---
name: appdev:add-component
description: Create a new reusable component using TDD (test first, then implementation)
argument-hint: ComponentName
allowed-tools: Bash, Write, Read, Edit, Glob, Grep, Skill
disable-model-invocation: true
---

# Add Reusable Component (TDD)

## Step 1: Parse Component Name

The name is in `$ARGUMENTS`. Validate `^[A-Z][A-Za-z0-9]*$` (PascalCase).

If empty, ask: "What's the component name? (e.g., `Button`, `HeaderCard`, `Avatar`)"

Store as `COMP_NAME`.

## Step 2: Identify Current App

Determine `APP_PATH=/Volumes/ProjectData/AppDev/Apps/<APP_NAME>`. If not in session, ask.

Decide subdirectory:
- UI primitives → `components/ui/`
- Composite/shared → `components/shared/`
- Feature-specific → `components/<feature>/`

Ask the user if unclear. Store as `COMP_DIR`.

## Step 3: Confirm Component Spec

Ask:
> "Briefly describe this component:
> - Purpose?
> - Props?
> - Variants/states?"

You need enough to write a test.

## Step 4: Invoke TDD Skill

Invoke `superpowers:test-driven-development`. The TDD skill will guide:
1. Write the failing test first
2. Verify it fails
3. Implement minimal code
4. Verify tests pass
5. Refactor

The component file goes at: `<APP_PATH>/<COMP_DIR>/<COMP_NAME>.tsx`
The test file goes at: `<APP_PATH>/<COMP_DIR>/<COMP_NAME>.test.tsx`

## Step 5: Test Template (use only as starting point — TDD skill drives the actual flow)

```tsx
// <COMP_NAME>.test.tsx
import { render } from '@testing-library/react-native';
import { <COMP_NAME> } from './<COMP_NAME>';

describe('<COMP_NAME>', () => {
  it('renders with required props', () => {
    const { getByText } = render(<<COMP_NAME> label="Hello" />);
    expect(getByText('Hello')).toBeTruthy();
  });
});
```

## Step 6: Component Template

```tsx
// <COMP_NAME>.tsx
import { View, Text, StyleSheet } from 'react-native';

interface <COMP_NAME>Props {
  label: string;
}

export function <COMP_NAME>({ label }: <COMP_NAME>Props) {
  return (
    <View style={styles.container}>
      <Text>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
});
```

## Step 7: Update Component Index

If `<COMP_DIR>/index.ts` exists, append the export:
```ts
export { <COMP_NAME> } from './<COMP_NAME>';
```

If it doesn't exist, create it.

## Step 8: Verify

Run tests for this component:
```bash
cd <APP_PATH> && npx jest <COMP_NAME>.test
```

If green, log to `.claude/session-log.md`.
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-add-component/ && git commit -m "feat(skills): add appdev-add-component (TDD-enforced component scaffold)"
```

### Task 5.7: Skill — appdev-preview

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-preview/skill.md`

- [ ] **Step 1: Create skill**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-preview
```

Create `skill.md`:
```markdown
---
name: appdev:preview
description: Start the Expo dev server and open the app in Expo Web (browser preview)
argument-hint: [app-name]
allowed-tools: Bash, Read, Glob, mcp__playwright__*
disable-model-invocation: true
---

# Start Preview (Expo Web by default)

## Step 1: Identify App

If `$ARGUMENTS` provided, use it. Otherwise, use the currently-open app from session context, or ask.

Store as `APP_NAME`. Verify `Apps/APP_NAME/` exists.

## Step 2: Check for Running Dev Server

```bash
lsof -i :8081 2>/dev/null | grep LISTEN || echo "free"
```

If port 8081 is in use, ask: "Another Expo server is running. Stop it first with `/appdev:preview-stop`?"

## Step 3: Start Expo (Web target)

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh APP_NAME web &
```

Run in background. Wait 5 seconds for the server to start.

## Step 4: Verify

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:8081
```

Expected: 200. If not, wait 5 more seconds and retry up to 3 times.

## Step 5: Open in Playwright (if MCP available)

If `mcp__playwright__*` tools are available, navigate to `http://localhost:8081` to take a screenshot of the running app and confirm it renders.

Show the user:
> "Dev server running on http://localhost:8081
>  - Press `i` in the terminal for iOS, `a` for Android, `w` for web reload
>  - Use `/appdev:reload` to force-reload
>  - Use `/appdev:preview-stop` to stop"
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-preview/ && git commit -m "feat(skills): add appdev-preview (Expo Web + Playwright preview)"
```

### Task 5.8: Skill — appdev-build-ios (with verification gate)

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-build-ios/skill.md`

- [ ] **Step 1: Create skill**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-build-ios
```

Create `skill.md`:
```markdown
---
name: appdev:build-ios
description: Build the iOS app (development profile) — runs verification gate first
argument-hint: [app-name]
allowed-tools: Bash, Read, Glob, Agent, Skill
disable-model-invocation: true
---

# Build iOS (with Verification Gate)

## Step 1: Identify App

If `$ARGUMENTS` provided, use it. Else use currently-open app or ask.

Store as `APP_NAME`. Verify `Apps/APP_NAME/` exists.

## Step 2: Pre-Build Verification (mandatory)

Invoke `superpowers:verification-before-completion`. The gate is:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME
npx tsc --noEmit
npx eslint .
npx jest
```

All three must pass. If ANY fails:
1. Stop the build
2. Show the failure to the user
3. Ask if they want to fix now or skip the build
4. If fixing: dispatch the appropriate agent (frontend-dev for type/lint/test issues)
5. Do NOT proceed without explicit user permission to bypass

## Step 3: Verify EAS Setup

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && [ -f eas.json ] && echo "ok" || echo "missing"
```

If missing, dispatch `devops-agent`:
```
Agent(subagent_type="devops-agent",
      prompt="Set up eas.json for app at Apps/APP_NAME/. Use development/preview/production profiles. iOS dev profile must support simulator builds.")
```

Wait for completion.

## Step 4: Run iOS Dev Build

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME
npx eas build --platform ios --profile development --local
```

This may take 15-30 minutes for a first build.

### Error Handling

| Error | Action |
|---|---|
| `Apple Developer login required` | Tell user: "Sign in to your Apple Developer account in the terminal — I cannot do this for you." Wait. |
| `bundle identifier conflict` | Read `app.json`, suggest a unique bundle ID. |
| `provisioning profile error` | Dispatch devops-agent to regenerate. |
| Build crash | Dispatch qa-tester with `superpowers:systematic-debugging`. |

## Step 5: Report Result

If success, show the user:
- Build artifact path (printed by EAS)
- How to install on simulator: `xcrun simctl install booted <path-to-.app>`

Append to `.claude/session-log.md`.
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-build-ios/ && git commit -m "feat(skills): add appdev-build-ios with verification gate"
```

---

## Phase 6: Simple Skills

Each skill below follows a small, repeatable pattern. Tasks group similar skills. Each task creates the directory + `skill.md`, then commits.

### Task 6.1: Skill — appdev-delete

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-delete/skill.md`

- [ ] **Step 1: Create skill**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-delete
```

Create `skill.md`:
```markdown
---
name: appdev:delete
description: Delete an app project (with double confirmation)
argument-hint: app-name
allowed-tools: Bash, Read, Glob
disable-model-invocation: true
---

# Delete App

## Step 1: Parse name
The app name is in `$ARGUMENTS`. If empty, ask. Verify `Apps/$APP_NAME/` exists.

## Step 2: First confirmation
Show what will be deleted (size, file count, last session date), then ask:
> "This will permanently delete `Apps/$APP_NAME/` and all its contents. Type the app name to confirm:"

If they don't type the exact name, abort.

## Step 3: Second confirmation
> "Final check: delete $APP_NAME? (yes/no)"

Only proceed on explicit `yes`.

## Step 4: Delete
```bash
rm -rf /Volumes/ProjectData/AppDev/Apps/$APP_NAME
```

## Step 5: Confirm
Show the user "Deleted. Remaining apps:" and run `/appdev:list`.
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-delete/ && git commit -m "feat(skills): add appdev-delete (double-confirm)"
```

### Task 6.2: Skill — appdev-status

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-status/skill.md`

- [ ] **Step 1: Create skill**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-status
```

Create `skill.md`:
```markdown
---
name: appdev:status
description: Show progress, open todos, and recent decisions for the current app
allowed-tools: Bash, Read, Glob
disable-model-invocation: true
---

# App Status

## Step 1: Identify app
Use currently-open app from session. If none, ask.

## Step 2: Read tracking files
Read `.claude/project-brief.md`, `.claude/todo.md`, `.claude/session-log.md` (last 5 entries), `.claude/design-decisions.md` (last 5 entries), `package.json`.

## Step 3: Display
```
**APP_NAME** — vX.Y.Z
Purpose: <brief>
Platform: <iOS/Android/both>

Open todos: N
- ...

Recent sessions:
- YYYY-MM-DD: <summary>
- ...

Recent decisions:
- YYYY-MM-DD: <title>
- ...
```
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-status/ && git commit -m "feat(skills): add appdev-status"
```

### Task 6.3: Skill — appdev-help

**Files:**
- Create: `/Volumes/ProjectData/AppDev/.claude/skills/appdev-help/skill.md`

- [ ] **Step 1: Create skill**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-help
```

Create `skill.md`:
```markdown
---
name: appdev:help
description: List all /appdev:* commands grouped by category
allowed-tools: Bash, Read, Glob
disable-model-invocation: true
---

# AppDev Help

Show this:

```
APPDEV COMMANDS

## App Management
/appdev:new-app          Create new app (intake → design → build)
/appdev:open APP         Resume work on existing app
/appdev:list             List all apps
/appdev:delete APP       Delete an app
/appdev:status           Show current app progress
/appdev:help             This help

## Development
/appdev:preview          Start dev server (Expo Web)
/appdev:preview-ios      iOS Simulator
/appdev:preview-android  Android Emulator
/appdev:preview-both     Both simulators
/appdev:preview-stop     Stop dev server
/appdev:reload           Force reload app

## Design & UI
/appdev:design           Start design exploration
/appdev:screens          List screens
/appdev:add-screen NAME  Add new screen
/appdev:theme            View/edit theme
/appdev:components       List components
/appdev:add-component N  Add component (TDD)

## Packages
/appdev:install PKG      Install npm package (Expo-compatible)
/appdev:uninstall PKG    Remove package
/appdev:update           Update all deps
/appdev:deps             Show installed deps

## Testing
/appdev:test             Run all tests
/appdev:test FILE        Run tests for one file
/appdev:lint             ESLint + Prettier check
/appdev:lint-fix         Auto-fix lint issues
/appdev:typecheck        TypeScript check

## Build & Deploy
/appdev:build-ios        iOS dev build
/appdev:build-android    Android dev build
/appdev:build-production Both platforms, production
/appdev:export           Export bundle

## Session
/appdev:todo             Show todos
/appdev:todo-add TASK    Add todo
/appdev:log              Session history
/appdev:decisions        Decisions log
/appdev:brief            Project brief
/appdev:clean            Clean caches/node_modules
```
```

- [ ] **Step 2: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-help/ && git commit -m "feat(skills): add appdev-help"
```

### Task 6.4: Preview variants — ios, android, both, stop, reload

These five skills are thin wrappers over `start-preview.sh`.

- [ ] **Step 1: Create appdev-preview-ios**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-preview-ios
```

`skill.md`:
```markdown
---
name: appdev:preview-ios
description: Boot iOS Simulator and run the app
argument-hint: [app-name]
allowed-tools: Bash, Read, mcp__xcodebuild__*
disable-model-invocation: true
---

# Preview on iOS Simulator

Identify the app (from `$ARGUMENTS` or session). Then:

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh APP_NAME ios &
```

Wait 10 seconds. Tell the user the simulator should be open with the app loading. If `mcp__xcodebuild__*` is available, take a screenshot to confirm.

Errors:
- Simulator not booting → `xcrun simctl list devices` and pick an available one
- Build error → check Metro bundler output in the terminal
```

- [ ] **Step 2: Create appdev-preview-android**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-preview-android
```

`skill.md`:
```markdown
---
name: appdev:preview-android
description: Boot Android Emulator and run the app
argument-hint: [app-name]
allowed-tools: Bash, Read, mcp__android-adb__*
disable-model-invocation: true
---

# Preview on Android Emulator

Identify the app. Then:

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh APP_NAME android &
```

If no emulator is running, the script will tell the user. They need to start one with `emulator -avd <name> &` (Android Studio AVD).

If `mcp__android-adb__*` is available, take a screenshot to confirm.
```

- [ ] **Step 3: Create appdev-preview-both**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-preview-both
```

`skill.md`:
```markdown
---
name: appdev:preview-both
description: Boot both iOS Simulator and Android Emulator, run the app on both
argument-hint: [app-name]
allowed-tools: Bash, Read, mcp__xcodebuild__*, mcp__android-adb__*
disable-model-invocation: true
---

# Preview on Both Platforms

Identify the app. Then:

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh APP_NAME both &
```

Tell the user to press `i` in the Expo dev menu for iOS and `a` for Android.
```

- [ ] **Step 4: Create appdev-preview-stop**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-preview-stop
```

`skill.md`:
```markdown
---
name: appdev:preview-stop
description: Stop the running Expo dev server (and optionally simulators)
allowed-tools: Bash
disable-model-invocation: true
---

# Stop Preview

## Step 1: Stop Expo
```bash
lsof -ti :8081 | xargs kill -9 2>/dev/null || echo "no process on 8081"
```

## Step 2: Ask about simulators
> "Also shut down simulators?"

If yes:
```bash
xcrun simctl shutdown all 2>/dev/null || true
adb -s emulator-5554 emu kill 2>/dev/null || true
```
```

- [ ] **Step 5: Create appdev-reload**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-reload
```

`skill.md`:
```markdown
---
name: appdev:reload
description: Force-reload the app in the running simulator(s)
allowed-tools: Bash
disable-model-invocation: true
---

# Reload App

Send 'r' to the running Expo process to reload all simulators.

```bash
# Send reload signal to Expo (terminal that owns the dev server)
# Or use the Expo dev menu:
xcrun simctl io booted recordInput "rr" 2>/dev/null
adb shell input text "rr" 2>/dev/null
```

If automatic reload fails, tell the user to press `r` in the Expo terminal manually.
```

- [ ] **Step 6: Commit all preview variants**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-preview-{ios,android,both,stop}/ .claude/skills/appdev-reload/ && git commit -m "feat(skills): add preview variants (ios, android, both, stop, reload)"
```

### Task 6.5: Screen & component listing — appdev-screens, appdev-add-screen, appdev-theme, appdev-components

- [ ] **Step 1: Create appdev-screens**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-screens
```

`skill.md`:
```markdown
---
name: appdev:screens
description: List all screens with implementation status
allowed-tools: Bash, Read, Glob
disable-model-invocation: true
---

# List Screens

Identify current app. Then:
```bash
find /Volumes/ProjectData/AppDev/Apps/APP_NAME/app -name "*.tsx" -type f
```

For each screen file, parse and show:
- Screen path (route)
- Has tests? (look for matching `.test.tsx`)
- Last modified date

Display as a table. Show count summary (e.g., "12 screens, 8 with tests").
```

- [ ] **Step 2: Create appdev-add-screen**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-add-screen
```

`skill.md`:
```markdown
---
name: appdev:add-screen
description: Scaffold a new screen following Expo Router conventions
argument-hint: ScreenName
allowed-tools: Bash, Write, Read, Edit, Glob
disable-model-invocation: true
---

# Add Screen

## Step 1: Parse name
`$ARGUMENTS` should be PascalCase ending in `Screen` (e.g., `SettingsScreen`). Validate.

## Step 2: Ask placement
> "Where should this screen live?"
> - Tabs (`app/(tabs)/`) — accessible from bottom nav
> - Auth (`app/(auth)/`) — pre-login flow
> - Modal (`app/modals/`) — modal sheet
> - Standalone (`app/`) — top-level route

## Step 3: Scaffold
Create the file at the chosen path. Use Expo Router default-export convention:

```tsx
// app/(tabs)/settings.tsx
import { View, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <ThemedText type="title">Settings</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
});
```

## Step 4: Update layout
If placed in `(tabs)` or `(auth)`, update the relevant `_layout.tsx` to register the new tab/screen.

## Step 5: Add test stub
Create `<screen>.test.tsx` with a basic render test.

## Step 6: Tell the user
"Screen scaffolded at <path>. Reload Expo to see it."
```

- [ ] **Step 3: Create appdev-theme**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-theme
```

`skill.md`:
```markdown
---
name: appdev:theme
description: View or edit the current theme (colors, spacing, typography)
allowed-tools: Bash, Read, Edit, Glob
disable-model-invocation: true
---

# View/Edit Theme

## Step 1: Identify app
Use current app or ask.

## Step 2: Read theme files
- `Apps/APP_NAME/constants/colors.ts`
- `Apps/APP_NAME/constants/spacing.ts`
- `Apps/APP_NAME/constants/typography.ts`

## Step 3: Display
Show each token table (light/dark colors, spacing scale, type scale).

## Step 4: Ask
> "Edit anything?"
> - Edit color token
> - Edit spacing scale
> - Edit typography
> - No, just viewing

If editing, use the Edit tool to modify the relevant file. Tell the user to reload Expo.
```

- [ ] **Step 4: Create appdev-components**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-components
```

`skill.md`:
```markdown
---
name: appdev:components
description: List all components with usage counts
allowed-tools: Bash, Read, Glob, Grep
disable-model-invocation: true
---

# List Components

Identify current app. Find all `.tsx` files in `components/` (excluding `.test.tsx`).

For each component:
1. Get name from filename
2. Count usage: `grep -r "from.*<ComponentName>" --include="*.tsx"` in `app/` and `components/`
3. Has test? Check for matching `.test.tsx`

Display:
```
| Component | Path | Usage | Has Test |
|---|---|---|---|
| Button | components/ui/Button.tsx | 12 | ✓ |
| Card | components/shared/Card.tsx | 5 | ✗ |
```

Suggest: "Components with 0 usage may be dead code. Components without tests need attention."
```

- [ ] **Step 5: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-{screens,add-screen,theme,components}/ && git commit -m "feat(skills): add screens, add-screen, theme, components"
```

### Task 6.6: Package management — install, uninstall, update, deps

- [ ] **Step 1: Create appdev-install**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-install
```

`skill.md`:
```markdown
---
name: appdev:install
description: Install an Expo-compatible npm package
argument-hint: package-name
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Install Package

`$ARGUMENTS` is the package (or space-separated list). If empty, ask.

Identify app. Then:
```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx expo install <packages>
```

`npx expo install` ensures version compatibility with the current Expo SDK.

After success, tell the user:
- Package(s) installed
- Suggest reload: `/appdev:reload` or restart Expo if it's a native module
```

- [ ] **Step 2: Create appdev-uninstall**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-uninstall
```

`skill.md`:
```markdown
---
name: appdev:uninstall
description: Remove an npm package
argument-hint: package-name
allowed-tools: Bash, Read, Grep
disable-model-invocation: true
---

# Uninstall Package

`$ARGUMENTS` is the package name. Identify app. Then:

## Step 1: Check usage
```bash
grep -r "from ['\"]<package>['\"]" /Volumes/ProjectData/AppDev/Apps/APP_NAME/{app,components,hooks,services,stores,utils} 2>/dev/null
```

If used, warn the user and list the files. Ask: "Uninstall anyway?"

## Step 2: Remove
```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npm uninstall <package>
```

## Step 3: Suggest cleanup
Tell the user to remove imports from the listed files (or run `/appdev:lint` to find them).
```

- [ ] **Step 3: Create appdev-update**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-update
```

`skill.md`:
```markdown
---
name: appdev:update
description: Update all dependencies (Expo-compatible)
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Update Dependencies

Identify app. Then:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx expo install --fix
```

This updates all packages to versions compatible with the current Expo SDK.

After: ask if the user wants to run `/appdev:test` to verify nothing broke.
```

- [ ] **Step 4: Create appdev-deps**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-deps
```

`skill.md`:
```markdown
---
name: appdev:deps
description: Show installed dependencies grouped by category
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Show Dependencies

Identify app. Read `Apps/APP_NAME/package.json`.

Display dependencies grouped:
- **Expo core** (expo-*, react-native-*)
- **Navigation** (expo-router, react-navigation)
- **State** (zustand, @tanstack/*)
- **UI** (moti, lucide-*, tamagui)
- **Forms** (react-hook-form, zod)
- **Data** (axios, *-secure-store, *-storage)
- **Other**

Show dev dependencies separately.
```

- [ ] **Step 5: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-{install,uninstall,update,deps}/ && git commit -m "feat(skills): add package management skills"
```

### Task 6.7: Testing & quality — test, test-file, lint, lint-fix, typecheck

- [ ] **Step 1: Create appdev-test (with debugging integration)**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-test
```

`skill.md`:
```markdown
---
name: appdev:test
description: Run the full Jest test suite — invokes systematic-debugging on failure
allowed-tools: Bash, Read, Skill, Agent
disable-model-invocation: true
---

# Run Tests

Identify app. Then:

## Step 1: Run tests
```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx jest --colors
```

## Step 2: On success
Run `superpowers:verification-before-completion` to confirm. Report results to user.

## Step 3: On failure
Invoke `superpowers:systematic-debugging`. The skill will guide:
1. Identify which tests failed
2. Read the test + source
3. Form a hypothesis
4. Fix or escalate

After investigation, optionally dispatch `qa-tester` for cross-platform validation if the failure is platform-specific.
```

- [ ] **Step 2: Create appdev-test-file**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-test-file
```

`skill.md`:
```markdown
---
name: appdev:test-file
description: Run tests for a specific file or pattern
argument-hint: file-or-pattern
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Run Tests for File

`$ARGUMENTS` is a file path or jest pattern.

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx jest <pattern> --verbose
```

Report results. On failure, suggest `/appdev:test` (full suite + debugging flow).
```

- [ ] **Step 3: Create appdev-lint**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-lint
```

`skill.md`:
```markdown
---
name: appdev:lint
description: Run ESLint and Prettier check
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Lint Check

Identify app. Then:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME
npx eslint .
npx prettier --check .
```

Report errors and warnings. If any, suggest `/appdev:lint-fix`.
```

- [ ] **Step 4: Create appdev-lint-fix**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-lint-fix
```

`skill.md`:
```markdown
---
name: appdev:lint-fix
description: Auto-fix ESLint and Prettier issues
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Lint Auto-Fix

Identify app. Then:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME
npx eslint . --fix
npx prettier --write .
```

Show what was changed (file count). Run `/appdev:lint` afterward to confirm clean.
```

- [ ] **Step 5: Create appdev-typecheck**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-typecheck
```

`skill.md`:
```markdown
---
name: appdev:typecheck
description: Run TypeScript type checker
allowed-tools: Bash, Read
disable-model-invocation: true
---

# TypeScript Check

Identify app. Then:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx tsc --noEmit
```

Report errors. If any, the user has options:
- Fix manually
- Dispatch `frontend-dev` to fix
- Inspect the file for context
```

- [ ] **Step 6: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-{test,test-file,lint,lint-fix,typecheck}/ && git commit -m "feat(skills): add testing and quality skills"
```

### Task 6.8: Build & deploy — build-android, build-production, export

- [ ] **Step 1: Create appdev-build-android**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-build-android
```

`skill.md`:
```markdown
---
name: appdev:build-android
description: Build Android dev profile (with verification gate)
argument-hint: [app-name]
allowed-tools: Bash, Read, Agent, Skill
disable-model-invocation: true
---

# Build Android (with Verification Gate)

Identify app.

## Step 1: Verification Gate
Invoke `superpowers:verification-before-completion`:
```bash
cd Apps/APP_NAME && npx tsc --noEmit && npx eslint . && npx jest
```
All must pass. If not, stop and ask user how to proceed.

## Step 2: Verify EAS setup
Same as build-ios — dispatch devops-agent if `eas.json` missing.

## Step 3: Build
```bash
cd Apps/APP_NAME && npx eas build --platform android --profile development --local
```

## Step 4: Report
Show artifact path. Tell user how to install: `adb install <path-to-.apk>`.
```

- [ ] **Step 2: Create appdev-build-production**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-build-production
```

`skill.md`:
```markdown
---
name: appdev:build-production
description: Production builds for both iOS and Android (strict verification)
argument-hint: [app-name]
allowed-tools: Bash, Read, Agent, Skill
disable-model-invocation: true
---

# Production Build (Both Platforms)

## Step 1: Strict verification gate
Invoke `superpowers:verification-before-completion`:
```bash
cd Apps/APP_NAME && npx tsc --noEmit && npx eslint . --max-warnings 0 && npx jest --coverage
```

All must pass. NO warnings allowed in production. If anything fails, stop and require user fix-or-abort.

## Step 2: Confirm
> "Production build of APP_NAME for iOS + Android. This will increment version and use store-signed credentials. Proceed?"

Wait for explicit `yes`.

## Step 3: Dispatch devops-agent
```
Agent(subagent_type="devops-agent",
      prompt="Run production build for app at Apps/APP_NAME/. Both platforms. Use eas.json production profile. Report artifact paths.")
```

## Step 4: Report
Surface the build URLs from EAS dashboard. Append to session-log.
```

- [ ] **Step 3: Create appdev-export**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-export
```

`skill.md`:
```markdown
---
name: appdev:export
description: Export the project bundle for manual deployment
argument-hint: [app-name]
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Export Project

Identify app. Then:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx expo export --platform all --output-dir dist
```

Report the output dir size and contents. Tell the user the bundle is in `dist/` ready for manual upload to a static host or EAS Update.
```

- [ ] **Step 4: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-{build-android,build-production,export}/ && git commit -m "feat(skills): add build-android, build-production, export"
```

### Task 6.9: Session & docs — todo, todo-add, log, decisions, brief, clean

- [ ] **Step 1: Create appdev-todo**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-todo
```

`skill.md`:
```markdown
---
name: appdev:todo
description: Show the current app's todo list
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Show Todo

Identify app. Read `Apps/APP_NAME/.claude/todo.md` and display it.

Count open `- [ ]` items vs done `- [x]` items. Show summary at top.
```

- [ ] **Step 2: Create appdev-todo-add**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-todo-add
```

`skill.md`:
```markdown
---
name: appdev:todo-add
description: Append a task to the todo list
argument-hint: task description
allowed-tools: Bash, Read, Edit
disable-model-invocation: true
---

# Add Todo

`$ARGUMENTS` is the task. If empty, ask: "What's the task?"

Append to `Apps/APP_NAME/.claude/todo.md` under the `## Open` section:
```
- [ ] <task> (added YYYY-MM-DD)
```

Confirm to user.
```

- [ ] **Step 3: Create appdev-log**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-log
```

`skill.md`:
```markdown
---
name: appdev:log
description: Show session history for the current app
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Session Log

Identify app. Read `Apps/APP_NAME/.claude/session-log.md` and display.

If long (>50 entries), show only the last 10. Tell the user to read the file directly for full history.
```

- [ ] **Step 4: Create appdev-decisions**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-decisions
```

`skill.md`:
```markdown
---
name: appdev:decisions
description: Show design decisions log
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Design Decisions

Identify app. Read `Apps/APP_NAME/.claude/design-decisions.md` and display.

Format each decision clearly: date, title, rationale.
```

- [ ] **Step 5: Create appdev-brief**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-brief
```

`skill.md`:
```markdown
---
name: appdev:brief
description: View or edit the project brief
allowed-tools: Bash, Read, Edit
disable-model-invocation: true
---

# Project Brief

Identify app. Read `Apps/APP_NAME/.claude/project-brief.md` and display.

Ask: "Edit anything?" If yes, use Edit tool to modify the relevant section.
```

- [ ] **Step 6: Create appdev-clean**

```bash
mkdir -p /Volumes/ProjectData/AppDev/.claude/skills/appdev-clean
```

`skill.md`:
```markdown
---
name: appdev:clean
description: Remove caches, node_modules, and temp files
argument-hint: [app-name]
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Clean App

Identify app.

## Step 1: Confirm
> "Remove these from APP_NAME?"
> - node_modules/
> - .expo/
> - dist/
> - ios/build/ (if exists)
> - android/build/ (if exists)
> - npm cache (~/.npm)

## Step 2: Run script
```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/clean.sh APP_NAME
```

## Step 3: Report
Show disk space recovered. Suggest `cd Apps/APP_NAME && npm install` to reinstall.
```

- [ ] **Step 7: Commit**

```bash
cd /Volumes/ProjectData/AppDev && git add .claude/skills/appdev-{todo,todo-add,log,decisions,brief,clean}/ && git commit -m "feat(skills): add session and docs skills"
```

---

## Phase 7: Verification

End-to-end verification that the wired-up system works.

### Task 7.1: Verify all skills are discoverable

**Files:** none

- [ ] **Step 1: Count skill directories**

```bash
ls -d /Volumes/ProjectData/AppDev/.claude/skills/*/ | wc -l
```
Expected: 37.

- [ ] **Step 2: Verify each has skill.md**

```bash
for d in /Volumes/ProjectData/AppDev/.claude/skills/*/; do
  [ -f "$d/skill.md" ] && echo "OK: $(basename $d)" || echo "MISSING: $(basename $d)"
done
```
All should show `OK`.

- [ ] **Step 3: Verify YAML frontmatter parses**

```bash
for f in /Volumes/ProjectData/AppDev/.claude/skills/*/skill.md; do
  head -1 "$f" | grep -q "^---$" && echo "OK: $(basename $(dirname $f))" || echo "BAD FRONTMATTER: $(basename $(dirname $f))"
done
```
All should show `OK`.

### Task 7.2: Verify all agents are discoverable

- [ ] **Step 1: Count agent files**

```bash
ls /Volumes/ProjectData/AppDev/.claude/agents/*.md | wc -l
```
Expected: 6.

- [ ] **Step 2: Verify each has YAML frontmatter**

```bash
for f in /Volumes/ProjectData/AppDev/.claude/agents/*.md; do
  head -1 "$f" | grep -q "^---$" && echo "OK: $(basename $f)" || echo "BAD: $(basename $f)"
done
```

### Task 7.3: Verify .mcp.json + settings.local.json parse

- [ ] **Step 1: Parse both**

```bash
node -e "JSON.parse(require('fs').readFileSync('/Volumes/ProjectData/AppDev/.mcp.json'))" && echo "mcp.json OK"
node -e "JSON.parse(require('fs').readFileSync('/Volumes/ProjectData/AppDev/.claude/settings.local.json'))" && echo "settings OK"
```

### Task 7.4: Verify all template configs parse

- [ ] **Step 1: Parse all template.json files**

```bash
for f in /Volumes/ProjectData/AppDev/Claude/templates/*/template.json; do
  node -e "JSON.parse(require('fs').readFileSync('$f'))" && echo "OK: $f" || echo "FAIL: $f"
done
```
Expected: 4 OKs.

### Task 7.5: Verify all scripts are syntactically valid

- [ ] **Step 1: Syntax check each**

```bash
for f in /Volumes/ProjectData/AppDev/Claude/scripts/*.sh; do
  bash -n "$f" && echo "OK: $(basename $f)" || echo "FAIL: $(basename $f)"
done
```

### Task 7.6: End-to-end smoke test (manual via Claude Code restart)

**Files:** none

- [ ] **Step 1: Restart Claude Code**

Tell the user: "Restart Claude Code (close and reopen this session) so it picks up the new `.claude/` agents, `.claude/` skills, and `.mcp.json`."

- [ ] **Step 2: Verify skills appear**

After restart, the user should be able to type `/appdev:` and see autocompletion for all 37 commands.

If autocomplete is empty:
- Verify `.claude/skills/` directory exists at the project root
- Verify each skill has valid YAML frontmatter
- Check Claude Code logs for skill load errors

- [ ] **Step 3: Verify agents loaded**

Have Claude Code dispatch a test agent:
```
Agent(subagent_type="lead-agent", prompt="Acknowledge you are loaded.")
```
Expected: a response from the lead-agent.

- [ ] **Step 4: Verify MCPs connected**

Check that `mcp__playwright__*` tools are available. Same for xcodebuild and android-adb (if those packages were installable).

- [ ] **Step 5: Run full smoke test — create a test app**

```
/appdev:new-app
```

Provide name `SmokeTest`, choose `blank-app`. The skill should:
1. Run `new-app.sh` successfully
2. Invoke `superpowers:brainstorming` for intake
3. Scaffold `Apps/SmokeTest/` with all expected directories and tracking files

After scaffolding completes, run:
```
/appdev:list
```
SmokeTest should appear.

- [ ] **Step 6: Cleanup smoke test**

```
/appdev:delete SmokeTest
```

Confirm twice. Verify `/appdev:list` no longer shows it.

### Task 7.7: Final commit and tag

- [ ] **Step 1: Confirm clean working tree**

```bash
cd /Volumes/ProjectData/AppDev && git status
```
Expected: nothing to commit.

- [ ] **Step 2: Tag the milestone**

```bash
cd /Volumes/ProjectData/AppDev && git tag -a v1.0-appdev-setup -m "AppDev workflow fully wired: 6 agents, 37 skills, 3 MCPs, 4 templates, Agent Teams + Superpowers integration"
```

- [ ] **Step 3: Update session log**

Append to `/Volumes/ProjectData/AppDev/CLAUDE.md` or a top-level `CHANGELOG.md`:
```
## v1.0 — 2026-04-16
Initial AppDev workflow setup: 6 agents, 37 slash commands, MCP integration (Playwright + XcodeBuild + ADB), Agent Teams, Superpowers integration in 12 key flows, 4 app templates.
```

---

## Self-Review Notes

After writing all 37 skills, 6 agents, MCPs, settings, scripts, templates, and CLAUDE.md:

1. **Spec coverage check** — every section of the spec has at least one task:
   - Section 1 (directory) → Phase 1, 2, 5, 6 (creates the structure)
   - Section 2 (.mcp.json) → Task 1.2
   - Section 3 (settings) → Task 1.3
   - Section 4 (6 agents) → Tasks 2.2-2.7
   - Section 5 (37 skills) → Tasks 5.2-5.8 + 6.1-6.9
   - Section 6 (4 templates) → Tasks 4.1-4.4
   - Section 7 (CLAUDE.md) → Task 1.5
   - Section 8 (superpowers integration) → embedded in skills 5.2, 5.5, 5.6, 5.8 + agents in Phase 2

2. **Type/method consistency** — agent names (`lead-agent`, `ui-designer`, `frontend-dev`, `backend-dev`, `qa-tester`, `devops-agent`) used consistently across all agent dispatches in skills. Skill names follow `appdev:<command>` pattern consistently.

3. **No placeholders** — every code block contains the actual content to use. No "TBD" or "implement later".

4. **Path consistency** — `/Volumes/ProjectData/AppDev/` used as root throughout. Per-app paths use `<APP_NAME>` placeholder which is documented in each skill.

5. **Known caveat** — MCP package names for `xcodebuild` and `android-adb` are pending Task 0.1 verification. If unavailable, the .mcp.json from Task 1.2 needs to be edited to omit those entries. The agents (qa-tester) already have shell-based fallbacks (`xcrun simctl`, `adb`) documented.

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-04-16-appdev-workflow-setup.md`.

**Two execution options:**

1. **Subagent-Driven (recommended)** — I dispatch a fresh subagent per task, review between tasks, fast iteration. Good fit for this plan's many independent tasks.

2. **Inline Execution** — Execute tasks in this session using executing-plans, batch execution with checkpoints.

Which approach?



