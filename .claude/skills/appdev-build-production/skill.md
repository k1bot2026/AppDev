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
