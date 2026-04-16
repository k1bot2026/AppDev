# API Integration Skill

## Patronen

### Fetch Wrapper
```typescript
// services/apiClient.ts
const API_URL = process.env.EXPO_PUBLIC_API_URL;

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = await SecureStore.getItemAsync('auth_token');
  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });
  if (!res.ok) throw new ApiError(res.status, await res.text());
  return res.json();
}

export const api = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, body: unknown) => request<T>(url, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(url: string, body: unknown) => request<T>(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(url: string) => request<T>(url, { method: 'DELETE' }),
};
```

### Error Handling
```typescript
class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
  get isUnauthorized() { return this.status === 401; }
  get isNotFound() { return this.status === 404; }
  get isServerError() { return this.status >= 500; }
}
```

### Offline Support met TanStack Query
```typescript
import { onlineManager } from '@tanstack/react-query';
import NetInfo from '@react-native-community/netinfo';

// Automatische online/offline detectie
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected);
  });
});
```

---

# Performance Skill

## Kritieke Regels

1. **FlatList voor lijsten** — Nooit ScrollView + map() voor dynamische data
2. **React.memo** — Voor list items en componenten die niet vaak veranderen
3. **useCallback** — Voor functies die als props doorgegeven worden
4. **useMemo** — Voor dure berekeningen
5. **Expo Image** — In plaats van React Native Image (caching, progressive loading)
6. **Lazy loading** — Schermen pas laden wanneer ze nodig zijn

### Image Optimalisatie
```typescript
import { Image } from 'expo-image';

<Image
  source={{ uri: imageUrl }}
  style={{ width: 200, height: 200 }}
  contentFit="cover"
  placeholder={blurhash} // Blur placeholder tijdens laden
  transition={200}       // Fade-in animatie
  cachePolicy="memory-disk" // Agressieve caching
/>
```

### Lijst Performance
```typescript
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={renderItem} // Functie buiten component of useCallback
  getItemLayout={(_, i) => ({ length: 80, offset: 80 * i, index: i })}
  windowSize={5}
  maxToRenderPerBatch={10}
  initialNumToRender={10}
  removeClippedSubviews={Platform.OS === 'android'}
  ItemSeparatorComponent={Divider}
  ListEmptyComponent={EmptyState}
  ListFooterComponent={isLoading ? <ActivityIndicator /> : null}
/>
```

### Bundle Size
- Tree-shake icons (import specifiek, niet hele sets)
- Lazy load heavy screens: `React.lazy()` + `Suspense`
- Gebruik `expo-image` (niet RN Image)
- Minimaliseer dependencies — check bundle impact voor installatie
