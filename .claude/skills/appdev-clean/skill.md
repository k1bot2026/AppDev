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
