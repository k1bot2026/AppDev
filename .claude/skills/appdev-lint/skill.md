---
name: appdev:lint
description: Run ESLint and Prettier check
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Lint Check

Identify app. Then:

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME
npx eslint .
npx prettier --check .
```

Report errors and warnings. If any, suggest `/appdev:lint-fix`.
