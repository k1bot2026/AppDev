# E-Commerce App Template

## Beschrijving
Volledig e-commerce app patroon met product catalogus, winkelwagen, checkout en bestellingen.

## Bevat
Alles van Auth App, plus:
- Product catalogus met categorieën en filters
- Product detail pagina
- Winkelwagen (persistent)
- Checkout flow (multi-step)
- Bestelling historie
- Zoeken met suggesties
- Favorieten/wishlist

## Navigatie Structuur
```
Stack (Root)
├── (auth)/
│   ├── login.tsx
│   └── register.tsx
├── (tabs)/
│   ├── Home → Category → Product [id]
│   ├── Search → Results → Product [id]
│   ├── Cart → Checkout (multi-step modal)
│   ├── Orders → Order Detail [id]
│   └── Profile → Settings
└── Modals
    ├── Filters
    ├── Product Quick View
    └── Checkout Steps
```

## Extra Dependencies
- stripe/react-native (betalingen)
- expo-image (product afbeeldingen)
- react-native-reanimated (cart animaties)
- @tanstack/react-query (product data caching)

## Extra Bestanden
```
src/
├── stores/
│   ├── useCartStore.ts        → Winkelwagen state
│   └── useFavoritesStore.ts   → Favorieten state
├── hooks/
│   ├── useProducts.ts         → Product queries
│   ├── useCategories.ts       → Categorie queries
│   └── useOrders.ts           → Order queries
├── components/
│   ├── ProductCard.tsx
│   ├── ProductGrid.tsx
│   ├── CartItem.tsx
│   ├── CartSummary.tsx
│   ├── CategoryChip.tsx
│   ├── PriceTag.tsx
│   ├── QuantitySelector.tsx
│   ├── RatingStars.tsx
│   └── SearchSuggestions.tsx
└── types/
    ├── product.types.ts
    ├── cart.types.ts
    └── order.types.ts
```

## Wanneer Gebruiken
- Webshops en marktplaatsen
- Food delivery apps
- Booking/reservering apps
- Elke app met producten en een koopflow
