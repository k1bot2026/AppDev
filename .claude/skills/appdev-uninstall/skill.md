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
