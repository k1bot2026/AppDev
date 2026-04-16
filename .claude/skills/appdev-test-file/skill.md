---
name: appdev:test-file
description: Run tests for a specific file or pattern
argument-hint: file-or-pattern
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Run Tests for File

`$ARGUMENTS` is a file path or jest pattern.

```bash
cd /Volumes/ProjectData/AppDev/Apps/APP_NAME && npx jest <pattern> --verbose
```

Report results. On failure, suggest `/appdev:test` (full suite + debugging flow).
