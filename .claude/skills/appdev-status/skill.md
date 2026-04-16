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
