---
name: appdev:add-screen
description: Scaffold a new screen following Expo Router conventions
argument-hint: ScreenName
allowed-tools: Bash, Write, Read, Edit, Glob
disable-model-invocation: true
---

# Add Screen

## Step 1: Parse name
`$ARGUMENTS` should be PascalCase ending in `Screen` (e.g., `SettingsScreen`). Validate.

## Step 2: Ask placement
> "Where should this screen live?"
> - Tabs (`app/(tabs)/`) — accessible from bottom nav
> - Auth (`app/(auth)/`) — pre-login flow
> - Modal (`app/modals/`) — modal sheet
> - Standalone (`app/`) — top-level route

## Step 3: Scaffold
Create the file at the chosen path. Use Expo Router default-export convention:

```tsx
// app/(tabs)/settings.tsx
import { View, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <ThemedText type="title">Settings</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
});
```

## Step 4: Update layout
If placed in `(tabs)` or `(auth)`, update the relevant `_layout.tsx` to register the new tab/screen.

## Step 5: Add test stub
Create `<screen>.test.tsx` with a basic render test.

## Step 6: Tell the user
"Screen scaffolded at <path>. Reload Expo to see it."
