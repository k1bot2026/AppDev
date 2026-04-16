# Blank App Template

## Beschrijving
Lege basis app met minimale setup. Ideaal als startpunt voor custom apps.

## Bevat
- Single screen (Home)
- Theme systeem (light/dark)
- Basis navigatie (Stack)
- TypeScript configuratie
- ESLint + Prettier

## Navigatie Structuur
```
Stack
└── Home (index.tsx)
```

## Dependencies
- expo-router
- react-native-safe-area-context
- react-native-screens
- expo-status-bar
- lucide-react-native
- zustand

## Bestanden
```
app/
├── _layout.tsx
└── index.tsx
src/
├── components/ui/
│   └── (leeg — bouw op naar behoefte)
├── hooks/
│   └── useTheme.ts
├── providers/
│   └── ThemeProvider.tsx
├── stores/
│   └── useAppStore.ts
└── theme/
    ├── index.ts
    ├── colors.ts
    ├── typography.ts
    └── spacing.ts
```

## Wanneer Gebruiken
- Custom app zonder standaard navigatie patroon
- Experimentele projecten
- Apps met unieke navigatie structuur
