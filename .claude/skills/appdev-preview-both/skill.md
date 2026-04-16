---
name: appdev:preview-both
description: Boot both iOS Simulator and Android Emulator, run the app on both
argument-hint: [app-name]
allowed-tools: Bash, Read, mcp__xcodebuild__*, mcp__android-adb__*
disable-model-invocation: true
---

# Preview on Both Platforms

Identify the app. Then:

```bash
bash /Volumes/ProjectData/AppDev/Claude/scripts/start-preview.sh APP_NAME both &
```

Tell the user to press `i` in the Expo dev menu for iOS and `a` for Android.
