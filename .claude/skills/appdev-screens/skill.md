---
name: appdev:screens
description: List all screens with implementation status
allowed-tools: Bash, Read, Glob
disable-model-invocation: true
---

# List Screens

Identify current app. Then:
```bash
find /Volumes/ProjectData/AppDev/Apps/APP_NAME/app -name "*.tsx" -type f
```

For each screen file, parse and show:
- Screen path (route)
- Has tests? (look for matching `.test.tsx`)
- Last modified date

Display as a table. Show count summary (e.g., "12 screens, 8 with tests").
