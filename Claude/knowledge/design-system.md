# Design System Skill

## Overzicht

Dit document definieert het standaard design systeem dat als basis dient voor elke nieuwe app. Per app kan het thema worden aangepast, maar de structuur en organisatie blijft hetzelfde.

## Thema Structuur

Elke app heeft een `src/theme/` map met:

```
theme/
├── index.ts          → Export createTheme functie
├── colors.ts         → Light en dark kleurenschema
├── typography.ts     → Font sizes, weights, line heights
├── spacing.ts        → Spacing schaal en border radii
├── shadows.ts        → Elevation / shadow stijlen
└── animations.ts     → Standaard animatie configuraties
```

## Implementatie

### Theme Provider
```typescript
// providers/ThemeProvider.tsx
import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useAppStore } from '@/stores/useAppStore';
import { createTheme, Theme } from '@/theme';

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const { isDarkMode } = useAppStore();
  const isDark = isDarkMode ?? systemScheme === 'dark';

  const theme = useMemo(() => createTheme(isDark), [isDark]);

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used within ThemeProvider');
  return theme;
}
```

### Kleuren Genereren
Bij het kiezen van kleuren voor een nieuwe app:

1. **Kies een primaire kleur** — De hoofdkleur van het merk/app
2. **Genereer varianten** — Light (tint), dark (shade), container versies
3. **Kies een secundaire kleur** — Complementair of analoog
4. **Definieer semantic kleuren** — Error, warning, success, info
5. **Maak surface kleuren** — Backgrounds, cards, overlays
6. **Test contrast** — Zorg voor WCAG AA compliance (4.5:1)

### Kleur Generatie Tool
```typescript
// utils/colorUtils.ts
export function hexToHSL(hex: string): { h: number; s: number; l: number } {
  // Convert hex to HSL for easy variant generation
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

// Genereer een kleurenpalet vanuit één basiskleur
export function generatePalette(baseHex: string) {
  const { h, s } = hexToHSL(baseHex);
  return {
    50:  `hsl(${h}, ${s}%, 95%)`,
    100: `hsl(${h}, ${s}%, 90%)`,
    200: `hsl(${h}, ${s}%, 80%)`,
    300: `hsl(${h}, ${s}%, 70%)`,
    400: `hsl(${h}, ${s}%, 60%)`,
    500: baseHex, // basis
    600: `hsl(${h}, ${s}%, 40%)`,
    700: `hsl(${h}, ${s}%, 30%)`,
    800: `hsl(${h}, ${s}%, 20%)`,
    900: `hsl(${h}, ${s}%, 10%)`,
  };
}
```

## Populaire Kleurenschema Voorbeelden

### Minimalistisch / Zakelijk
```
Primary:   #2563EB (Blue 600)
Secondary: #64748B (Slate 500)
Surface:   #F8FAFC (Slate 50)
Background:#FFFFFF
```

### Warm / Organisch
```
Primary:   #D97706 (Amber 600)
Secondary: #059669 (Emerald 600)
Surface:   #FFFBEB (Amber 50)
Background:#FEF3C7
```

### Modern / Energiek
```
Primary:   #8B5CF6 (Violet 500)
Secondary: #EC4899 (Pink 500)
Surface:   #FAF5FF (Violet 50)
Background:#FFFFFF
```

### Donker / Premium
```
Primary:   #F59E0B (Amber 500)
Secondary: #6366F1 (Indigo 500)
Surface:   #1E293B (Slate 800)
Background:#0F172A (Slate 900)
```

## Font Aanbevelingen

### System Fonts (geen extra downloads)
- **iOS**: SF Pro Display (headers), SF Pro Text (body)
- **Android**: Roboto (all), Google Sans (headers als beschikbaar)

### Custom Fonts (via expo-font)
Populaire combinaties:
- **Headers**: Poppins / Inter / Montserrat / Outfit / Space Grotesk
- **Body**: Inter / Source Sans Pro / Nunito / DM Sans
- **Mono**: JetBrains Mono / Fira Code (voor code/data)

```typescript
// Fonts laden met expo-font
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';

const [fontsLoaded] = useFonts({
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
});
```

## Icoon Systemen

### Lucide React Native (aanbevolen)
```bash
npm install lucide-react-native react-native-svg
```
- Consistent, modern design
- 1200+ iconen
- Tree-shakable (kleine bundle)
- Instelbare grootte, kleur, strokeWidth

### @expo/vector-icons
```bash
npx expo install @expo/vector-icons
```
- Meerdere icon sets (Ionicons, MaterialIcons, FontAwesome, Feather)
- Ingebouwd in Expo
- Grotere bundle maar meer keuze
