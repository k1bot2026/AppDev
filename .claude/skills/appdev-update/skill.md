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
