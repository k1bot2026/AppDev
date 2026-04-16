# Tabs App Template

## Beschrijving
App met bottom tab navigatie — het meest voorkomende patroon voor consumer apps.

## Bevat
- Bottom tab navigator (3-5 tabs)
- Stack navigatie binnen elke tab
- Theme systeem (light/dark)
- Basis componenten (Button, Card, Input, Avatar)
- Pull-to-refresh patronen

## Navigatie Structuur
```
Stack (Root)
├── (tabs)/
│   ├── Home → Detail [id]
│   ├── Search → Results → Detail [id]
│   ├── Notifications
│   └── Profile → Settings → Sub-settings
└── Modal screens
```

## Extra Dependencies
- @tanstack/react-query
- react-native-reanimated
- expo-image
- expo-haptics

## Bestanden
```
app/
├── _layout.tsx              → Root stack + providers
├── (tabs)/
│   ├── _layout.tsx          → Tab navigator config
│   ├── index.tsx            → Home tab
│   ├── search.tsx           → Search tab
│   ├── notifications.tsx    → Notifications tab
│   └── profile.tsx          → Profile tab
├── details/[id].tsx         → Shared detail screen
└── settings/
    ├── _layout.tsx
    └── index.tsx
src/
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Avatar.tsx
│   │   ├── Badge.tsx
│   │   ├── Skeleton.tsx
│   │   └── index.ts
│   └── layout/
│       ├── Container.tsx
│       ├── Row.tsx
│       └── Spacer.tsx
├── hooks/
│   ├── useTheme.ts
│   └── useRefresh.ts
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
- Social media apps
- Nieuws/content apps
- E-commerce apps
- Productiviteit apps
- De meeste consumer-facing apps
