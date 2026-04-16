---
name: appdev:lint-fix
description: Auto-fix ESLint and Prettier issues
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Lint Auto-Fix

Identify app. Then:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME
npx eslint . --fix
npx prettier --write .
```

Show what was changed (file count). Run `/appdev:lint` afterward to confirm clean.
