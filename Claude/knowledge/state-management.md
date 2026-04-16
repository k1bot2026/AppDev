# State Management Skill

## Overzicht

Kies het juiste state management patroon op basis van het type data.

## Beslisboom

```
Welk type state?
├── UI state (modal open, tab actief) → useState / useReducer
├── Form state → React Hook Form
├── Server state (API data) → TanStack Query
├── Global client state (auth, theme) → Zustand
├── Cross-component (zonder prop drilling) → Zustand of Context
└── Persistente state (onthouden na app sluiten) → Zustand + AsyncStorage
```

## Zustand (Global Client State)

```bash
npm install zustand
npx expo install @react-native-async-storage/async-storage
```

### Basis Store
```typescript
import { create } from 'zustand';

interface CounterStore {
  count: number;
  increment: () => void;
  decrement: () => void;
  reset: () => void;
}

export const useCounterStore = create<CounterStore>((set) => ({
  count: 0,
  increment: () => set((s) => ({ count: s.count + 1 })),
  decrement: () => set((s) => ({ count: s.count - 1 })),
  reset: () => set({ count: 0 }),
}));

// Gebruik in component
const count = useCounterStore((s) => s.count); // selecteer alleen wat je nodig hebt
const increment = useCounterStore((s) => s.increment);
```

### Persist Middleware
```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      isDarkMode: false,
      language: 'nl',
      notificationsEnabled: true,
      toggleDarkMode: () => set((s) => ({ isDarkMode: !s.isDarkMode })),
      setLanguage: (lang: string) => set({ language: lang }),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```

## TanStack Query (Server State)

```bash
npm install @tanstack/react-query
```

### Setup
```typescript
// services/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,     // 5 minuten vers
      gcTime: 30 * 60 * 1000,        // 30 min cache
      retry: 2,
      refetchOnWindowFocus: false,    // Niet nodig in mobile
    },
  },
});
```

### Query Hook Pattern
```typescript
// hooks/useProducts.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Lijst ophalen
export function useProducts(category?: string) {
  return useQuery({
    queryKey: ['products', { category }],
    queryFn: () => api.getProducts({ category }),
  });
}

// Enkel item ophalen
export function useProduct(id: string) {
  return useQuery({
    queryKey: ['products', id],
    queryFn: () => api.getProduct(id),
    enabled: !!id, // Alleen fetchen als id beschikbaar is
  });
}

// Item aanmaken
export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateProductInput) => api.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}
```

### Gebruik in Component
```typescript
function ProductList() {
  const { data: products, isLoading, error, refetch } = useProducts();

  if (isLoading) return <SkeletonList />;
  if (error) return <ErrorState onRetry={refetch} />;
  if (!products?.length) return <EmptyState title="Geen producten" />;

  return (
    <FlatList
      data={products}
      renderItem={({ item }) => <ProductCard product={item} />}
      onRefresh={refetch}
      refreshing={isLoading}
    />
  );
}
```

## React Hook Form (Form State)

```bash
npm install react-hook-form zod @hookform/resolvers
```

```typescript
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(2, 'Naam moet minimaal 2 tekens zijn'),
  email: z.string().email('Ongeldig emailadres'),
  age: z.number().min(18, 'Minimaal 18 jaar'),
});

type FormData = z.infer<typeof schema>;

function ProfileForm() {
  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', age: 0 },
  });

  const onSubmit = (data: FormData) => {
    console.log(data);
  };

  return (
    <View>
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, value } }) => (
          <Input label="Naam" value={value} onChangeText={onChange} error={errors.name?.message} />
        )}
      />
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value } }) => (
          <Input label="Email" value={value} onChangeText={onChange} error={errors.email?.message} keyboardType="email-address" />
        )}
      />
      <Button label="Opslaan" onPress={handleSubmit(onSubmit)} />
    </View>
  );
}
```
