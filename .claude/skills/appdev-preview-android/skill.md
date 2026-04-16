---
name: appdev:preview-android
description: Boot Android Emulator and run the app
argument-hint: [app-name]
allowed-tools: Bash, Read, mcp__android-adb__*
disable-model-invocation: true
---

# Preview on Android Emulator

Identify the app. Then:

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh APP_NAME android &
```

If no emulator is running, the script will tell the user. They need to start one with `emulator -avd <name> &` (Android Studio AVD).

If `mcp__android-adb__*` is available, take a screenshot to confirm.
