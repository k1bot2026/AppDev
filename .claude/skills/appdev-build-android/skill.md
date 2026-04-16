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
