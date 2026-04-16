# Navigation Patterns Skill

## Overzicht

Dit document beschrijft de navigatiepatronen die beschikbaar zijn in Expo Router en wanneer je welk patroon gebruikt.

## Navigatie Types

### 1. Tab Navigation
**Wanneer**: App met 3-5 gelijkwaardige hoofdsecties
**Voorbeeld**: Social media, e-commerce, nieuws apps

```
app/(tabs)/_layout.tsx     → Tab navigator
app/(tabs)/index.tsx       → Tab 1 (Home)
app/(tabs)/search.tsx      → Tab 2
app/(tabs)/create.tsx      → Tab 3
app/(tabs)/inbox.tsx       → Tab 4
app/(tabs)/profile.tsx     → Tab 5
```

### 2. Stack Navigation
**Wanneer**: Lineaire flow van schermen (detail, sub-pagina's)
**Voorbeeld**: Instellingen, formulier wizards

```
app/settings/_layout.tsx   → Stack navigator
app/settings/index.tsx     → Overzicht
app/settings/account.tsx   → Account instellingen
app/settings/privacy.tsx   → Privacy instellingen
```

### 3. Drawer Navigation
**Wanneer**: Veel navigatie items, enterprise/dashboard apps
**Voorbeeld**: Admin panels, mail clients

```
app/(drawer)/_layout.tsx   → Drawer navigator
app/(drawer)/dashboard.tsx → Dashboard
app/(drawer)/reports.tsx   → Rapporten
```

### 4. Modal Presentation
**Wanneer**: Tijdelijke taken (create, edit, filters)
**Voorbeeld**: Nieuw bericht, login, zoekfilters

```typescript
// In _layout.tsx
<Stack.Screen name="create-post" options={{ presentation: 'modal' }} />

// Navigeren
router.push('/create-post');
```

### 5. Combinaties (meest voorkomend)
```
Root Stack
├── (auth)          → Auth Stack (login, register, forgot-password)
├── (tabs)          → Hoofdnavigatie
│   ├── Home Stack  → Home → Detail → Subniveau
│   ├── Search      → Zoeken → Resultaat detail
│   ├── Profile     → Profiel → Edit → Settings
│   └── ...
├── modal-create    → Modal: Nieuw item
├── modal-filter    → Modal: Filters
└── [id]            → Dynamic detail pagina
```

## Expo Router Configuratie

### Tab Layout met Iconen
```typescript
// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Home, Search, PlusCircle, Bell, User } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { Platform } from 'react-native';

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.outlineVariant,
          borderTopWidth: 0.5,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{
        title: 'Home',
        tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
      }} />
      <Tabs.Screen name="search" options={{
        title: 'Zoeken',
        tabBarIcon: ({ color, size }) => <Search size={size} color={color} />,
      }} />
      <Tabs.Screen name="create" options={{
        title: 'Nieuw',
        tabBarIcon: ({ color, size }) => <PlusCircle size={size} color={color} />,
      }} />
      <Tabs.Screen name="notifications" options={{
        title: 'Meldingen',
        tabBarIcon: ({ color, size }) => <Bell size={size} color={color} />,
        tabBarBadge: 3, // Dynamisch via state
      }} />
      <Tabs.Screen name="profile" options={{
        title: 'Profiel',
        tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
      }} />
    </Tabs>
  );
}
```

### Protected Routes (Auth Guard)
```typescript
// app/_layout.tsx
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

function useProtectedRoute(isAuthenticated: boolean) {
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, segments]);
}

export default function RootLayout() {
  const { isAuthenticated, loading } = useAuth();
  useProtectedRoute(isAuthenticated);

  if (loading) return <SplashScreen />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="modal-create" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
```

### Navigatie Helpers
```typescript
// Navigeren
import { router } from 'expo-router';

// Push (voeg toe aan stack)
router.push('/settings');
router.push(`/items/${itemId}`);

// Replace (vervang huidig scherm)
router.replace('/(tabs)');

// Back
router.back();

// Dismiss (sluit modal)
router.dismiss();

// Parameters meegeven
router.push({ pathname: '/items/[id]', params: { id: '123' } });

// Parameters ontvangen
import { useLocalSearchParams } from 'expo-router';
const { id } = useLocalSearchParams<{ id: string }>();
```

## Beslisboom: Welk Navigatie Patroon?

```
Hoeveel hoofdsecties heeft de app?
├── 2-5 gelijkwaardige secties → TAB NAVIGATION
├── 6+ secties → DRAWER NAVIGATION
├── 1 hoofdflow → STACK NAVIGATION
└── Mix → TABS + STACKS (meest voorkomend)

Heeft de app een login?
├── Ja → Auth groep (auth) + Protected routes
└── Nee → Direct naar tabs/main

Zijn er "create" of "edit" flows?
├── Ja → MODAL PRESENTATION
└── Nee → Stack push

Zijn er detail pagina's?
├── Ja, vanuit meerdere tabs → Shared dynamic routes [id].tsx
├── Ja, vanuit één tab → Nested stack binnen tab
└── Nee → Flat tab structure
```
