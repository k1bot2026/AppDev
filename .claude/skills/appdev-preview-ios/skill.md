---
name: appdev:preview-ios
description: Boot iOS Simulator and run the app
argument-hint: [app-name]
allowed-tools: Bash, Read, mcp__xcodebuild__*
disable-model-invocation: true
---

# Preview on iOS Simulator

Identify the app (from `$ARGUMENTS` or session). Then:

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh APP_NAME ios &
```

Wait 10 seconds. Tell the user the simulator should be open with the app loading. If `mcp__xcodebuild__*` is available, take a screenshot to confirm.

Errors:
- Simulator not booting → `xcrun simctl list devices` and pick an available one
- Build error → check Metro bundler output in the terminal
