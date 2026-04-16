---
name: appdev:typecheck
description: Run TypeScript type checker
allowed-tools: Bash, Read
disable-model-invocation: true
---

# TypeScript Check

Identify app. Then:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx tsc --noEmit
```

Report errors. If any, the user has options:
- Fix manually
- Dispatch `frontend-dev` to fix
- Inspect the file for context
