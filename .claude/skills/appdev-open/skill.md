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
