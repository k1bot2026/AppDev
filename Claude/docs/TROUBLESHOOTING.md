# Troubleshooting

## Veelvoorkomende Problemen

### Expo / Metro Bundler

**Probleem: "Unable to resolve module" error**
```bash
# Oplossing 1: Cache wissen
npx expo start --clear

# Oplossing 2: node_modules opnieuw installeren
rm -rf node_modules
npm install

# Oplossing 3: Watchman reset
watchman watch-del-all
```

**Probleem: Metro bundler start niet**
```bash
# Check of een ander proces poort 8081 gebruikt
lsof -i :8081
kill -9 <PID>

# Of gebruik een andere poort
npx expo start --port 8082
```

**Probleem: "Invariant Violation: requireNativeComponent" error**
```bash
# Meestal een ontbrekende native dependency
npx expo install <package-naam>

# Of pods opnieuw installeren (iOS)
cd ios && pod install && cd ..
```

---

### iOS Simulator

**Probleem: Simulator opent niet**
```bash
# Check of Xcode correct geconfigureerd is
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer

# Open Simulator handmatig
open -a Simulator

# Reset simulator
xcrun simctl erase all
```

**Probleem: App installeert niet op simulator**
```bash
# Simulator resetten
xcrun simctl shutdown all
xcrun simctl erase all
npx expo start --ios
```

**Probleem: "No simulator available"**
- Open Xcode → Settings → Platforms → download iOS Simulator runtime
- Of: Xcode → Window → Devices and Simulators → + Add Simulator

---

### Android Emulator

**Probleem: Emulator start niet**
```bash
# Check of ANDROID_HOME correct is ingesteld
echo $ANDROID_HOME
# Moet /Users/JOUNAAM/Library/Android/sdk zijn

# List beschikbare AVDs
emulator -list-avds

# Start met verbose logging
emulator -avd NAAM -verbose
```

**Probleem: "SDK location not found"**
```bash
# Maak local.properties in project root
echo "sdk.dir=$HOME/Library/Android/sdk" > android/local.properties
```

**Probleem: Emulator is traag**
- Android Studio → AVD Manager → edit device
- Kies x86_64 system image (niet arm64 op Intel Macs)
- Verhoog RAM naar 2048MB
- Enable hardware acceleration (HAXM op Intel, HVF op Apple Silicon)

---

### TypeScript

**Probleem: Type errors na package installatie**
```bash
# Types installeren
npm install -D @types/PACKAGE_NAAM

# TypeScript cache wissen
rm -rf tsconfig.tsbuildinfo
npx tsc --noEmit
```

**Probleem: Path aliases (@/) werken niet**
- Check `tsconfig.json` heeft `paths` configuratie
- Check `babel.config.js` heeft `module-resolver` plugin
- Herstart Metro: `npx expo start --clear`

---

### Builds (EAS)

**Probleem: iOS build faalt met signing error**
```bash
# Opnieuw configureren
eas credentials --platform ios

# Of een nieuw provisioning profile genereren
eas build --platform ios --profile development --clear-credentials
```

**Probleem: Android build faalt**
```bash
# Gradle cache wissen
cd android && ./gradlew clean && cd ..

# Of EAS opnieuw configureren
eas build:configure
```

---

### Performance

**Probleem: App is traag / laggy scroll**
- Gebruik `FlatList` i.p.v. `ScrollView` + `.map()`
- Voeg `React.memo()` toe aan list items
- Check op onnodige re-renders met React DevTools
- Gebruik `useCallback` voor event handlers in lijsten

**Probleem: Grote app bundle**
```bash
# Analyseer bundle grootte
npx react-native-bundle-visualizer

# Check ongebruikte packages
npx depcheck
```

---

## Handige Commands

```bash
# Expo diagnostics
npx expo-doctor

# Expo config valideren
npx expo config --type public

# React Native info
npx react-native info

# Node modules opschonen en opnieuw installeren
rm -rf node_modules package-lock.json
npm install

# Alle caches wissen (nucleaire optie)
watchman watch-del-all
rm -rf node_modules
rm -rf $TMPDIR/react-*
rm -rf $TMPDIR/metro-*
npm install
npx expo start --clear
```
