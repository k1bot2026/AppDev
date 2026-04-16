---
name: appdev:reload
description: Force-reload the app in the running simulator(s)
allowed-tools: Bash
disable-model-invocation: true
---

# Reload App

Send 'r' to the running Expo process to reload all simulators.

```bash
# Send reload signal to Expo (terminal that owns the dev server)
# Or use the Expo dev menu:
xcrun simctl io booted recordInput "rr" 2>/dev/null
adb shell input text "rr" 2>/dev/null
```

If automatic reload fails, tell the user to press `r` in the Expo terminal manually.
