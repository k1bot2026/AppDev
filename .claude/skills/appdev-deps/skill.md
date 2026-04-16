---
name: appdev:deps
description: Show installed dependencies grouped by category
allowed-tools: Bash, Read
disable-model-invocation: true
---

# Show Dependencies

Identify app. Read `Apps/APP_NAME/package.json`.

Display dependencies grouped:
- **Expo core** (expo-*, react-native-*)
- **Navigation** (expo-router, react-navigation)
- **State** (zustand, @tanstack/*)
- **UI** (moti, lucide-*, tamagui)
- **Forms** (react-hook-form, zod)
- **Data** (axios, *-secure-store, *-storage)
- **Other**

Show dev dependencies separately.
