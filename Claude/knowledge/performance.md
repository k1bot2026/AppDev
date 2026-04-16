# Performance Skill

## Overzicht

Performance is cruciaal voor mobiele apps. Gebruikers verwachten instant responses en vloeiende animaties (60fps). Dit document beschrijft de belangrijkste patronen.

## Rendering Performance

### Vermijd Onnodige Re-renders

```typescript
// ❌ SLECHT — nieuwe objecten/functies bij elke render
function ParentComponent() {
  return (
    <FlatList
      data={items}
      renderItem={({ item }) => (
        <ItemCard
          item={item}
          onPress={() => handlePress(item.id)}  // Nieuwe functie elke render!
          style={{ padding: 16 }}                // Nieuw object elke render!
        />
      )}
    />
  );
}

// ✅ GOED — stabiele referenties
const ItemCard = React.memo(({ item, onPress }) => {
  // Component rendert alleen als props daadwerkelijk veranderen
  return (
    <Pressable style={styles.card} onPress={() => onPress(item.id)}>
      <Text>{item.title}</Text>
    </Pressable>
  );
});

function ParentComponent() {
  const handlePress = useCallback((id: string) => {
    // handler logica
  }, []);

  const renderItem = useCallback(({ item }) => (
    <ItemCard item={item} onPress={handlePress} />
  ), [handlePress]);

  return (
    <FlatList
      data={items}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
    />
  );
}

const keyExtractor = (item: Item) => item.id;
```

### FlatList Optimalisaties

```typescript
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={renderItem}
  // Performance props:
  getItemLayout={(_, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
  windowSize={5}              // Render 5 schermen aan weerszijden
  maxToRenderPerBatch={10}    // Max items per batch
  initialNumToRender={10}     // Items bij eerste render
  removeClippedSubviews={true} // Unmount items buiten beeld (Android)
  updateCellsBatchingPeriod={50} // Batch interval in ms
/>
```

### Wanneer React.memo Gebruiken
- ✅ List items (altijd)
- ✅ Componenten die zelden veranderen maar vaak re-renderen door parent
- ✅ Componenten met dure render logica
- ❌ Simpele componenten met weinig props
- ❌ Componenten die bijna altijd veranderen

## Image Optimalisatie

```typescript
import { Image } from 'expo-image';

// ✅ Expo Image met caching en blur placeholder
<Image
  source={{ uri: imageUrl }}
  style={{ width: 300, height: 200 }}
  contentFit="cover"
  placeholder={{ blurhash: 'LGF5]+Yk^6#M@-5c,1J5@[or[Q6.' }}
  transition={200}
  cachePolicy="memory-disk"
  recyclingKey={imageUrl}  // Hergebruik in lijsten
/>

// Responsive image sizing
import { Dimensions } from 'react-native';
const screenWidth = Dimensions.get('window').width;
const imageWidth = screenWidth - 32; // 16px padding aan elke kant
const imageHeight = imageWidth * 0.6; // 5:3 aspect ratio
```

## Navigation Performance

```typescript
// Lazy loading van schermen
import { lazy, Suspense } from 'react';

const HeavyScreen = lazy(() => import('./HeavyScreen'));

function App() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <HeavyScreen />
    </Suspense>
  );
}
```

## State Performance

```typescript
// ✅ Selecteer alleen wat je nodig hebt uit Zustand
const count = useStore((s) => s.count);           // Goed: specifiek
const { count, items } = useStore();               // Slecht: hele store

// ✅ Gebruik shallow comparison voor objecten
import { shallow } from 'zustand/shallow';
const { name, email } = useStore(
  (s) => ({ name: s.name, email: s.email }),
  shallow
);
```

## Bundle Size

```bash
# Analyseer wat er in je bundle zit
npx react-native-bundle-visualizer

# Check ongebruikte packages
npx depcheck

# Specifieke icon imports (niet hele set)
import { Home } from 'lucide-react-native';       // ✅ Tree-shakable
import * as Icons from 'lucide-react-native';      // ❌ Hele library
```

## Checklist

- [ ] FlatList voor alle dynamische lijsten
- [ ] React.memo op list items
- [ ] useCallback voor event handlers die als props doorgegeven worden
- [ ] Expo Image met caching en placeholders
- [ ] Geen inline styles in loops (gebruik StyleSheet.create)
- [ ] Lazy loading voor zware schermen
- [ ] Specifieke Zustand selectors
- [ ] Tree-shaked icon imports
- [ ] Geen console.log in productie
- [ ] Afbeeldingen geoptimaliseerd (formaat en compressie)
