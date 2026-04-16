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
