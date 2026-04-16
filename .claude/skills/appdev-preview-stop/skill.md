---
name: appdev:preview-stop
description: Stop the running Expo dev server (and optionally simulators)
allowed-tools: Bash
disable-model-invocation: true
---

# Stop Preview

## Step 1: Stop Expo
```bash
lsof -ti :8081 | xargs kill -9 2>/dev/null || echo "no process on 8081"
```

## Step 2: Ask about simulators
> "Also shut down simulators?"

If yes:
```bash
xcrun simctl shutdown all 2>/dev/null || true
adb -s emulator-5554 emu kill 2>/dev/null || true
```
