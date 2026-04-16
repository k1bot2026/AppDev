---
name: appdev:export
description: Export the project bundle for manual deployment
argument-hint: [app-name]
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Export Project

Identify app. Then:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx expo export --platform all --output-dir dist
```

Report the output dir size and contents. Tell the user the bundle is in `dist/` ready for manual upload to a static host or EAS Update.
