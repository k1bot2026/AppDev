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
