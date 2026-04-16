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
