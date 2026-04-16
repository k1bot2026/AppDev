# Component Library Skill

## Overzicht

Standaard herbruikbare componenten die in elke app beschikbaar moeten zijn. Deze worden als eerste gebouwd bij een nieuw project.

## Basis Componenten

### Button
```typescript
// Varianten: primary, secondary, outlined, ghost, destructive
// Sizes: sm, md, lg
// States: default, pressed, disabled, loading
// Props: label, onPress, variant, size, loading, disabled, icon, iconPosition
```

### Text
```typescript
// Wraps React Native Text met theme typography
// Props: variant (displayLarge...labelSmall), color, align, numberOfLines
```

### Input
```typescript
// Text input met label, error state, iconen
// Props: label, placeholder, value, onChangeText, error, helperText,
//        leftIcon, rightIcon, secureTextEntry, multiline, keyboardType
```

### Card
```typescript
// Container met elevation/border
// Varianten: elevated, filled, outlined
// Props: children, variant, onPress, style
```

### Avatar
```typescript
// Profielfoto of initialen
// Sizes: xs(24), sm(32), md(40), lg(56), xl(72)
// Props: source, name (voor initialen fallback), size
```

### Badge
```typescript
// Status indicator of count
// Varianten: default, success, warning, error, info
// Props: label, variant, size
```

### Divider
```typescript
// Horizontale of verticale scheidslijn
// Props: orientation, color, spacing
```

### Icon
```typescript
// Wrapper rond Lucide icons met theme kleuren
// Props: name, size, color
```

## Layout Componenten

### Container
```typescript
// SafeAreaView + padding wrapper
// Props: children, edges (top/bottom/left/right), style
```

### Row / Column
```typescript
// Flex containers
// Props: children, gap, align, justify, wrap
```

### Spacer
```typescript
// Flexibele spacing
// Props: size (xs...xxxl) of flex
```

### KeyboardAvoidingView
```typescript
// Platform-aware keyboard avoiding
// Wraps content dat verschuift wanneer keyboard opent
```

## Interactieve Componenten

### BottomSheet
```typescript
// Modal sheet van onderaf
// Props: isOpen, onClose, snapPoints, children
// Gebruik @gorhom/bottom-sheet
```

### ActionSheet
```typescript
// Lijst van acties in een bottom sheet
// Props: isOpen, onClose, actions: { label, onPress, destructive? }[]
```

### Toast / Snackbar
```typescript
// Korte feedback melding
// Props: message, type (success/error/info/warning), duration, action?
// Gebruik react-native-toast-message of burnt
```

### Dialog / Alert
```typescript
// Bevestiging dialoog
// Props: title, message, confirmLabel, cancelLabel, onConfirm, onCancel, destructive?
```

### Skeleton
```typescript
// Loading placeholder
// Varianten: text, circle, rect, card
// Props: width, height, variant, animate
```

## Form Componenten

### Select / Picker
```typescript
// Dropdown selectie
// Props: label, options: { label, value }[], value, onChange, error
// iOS: native picker in sheet
// Android: native picker dropdown
```

### Checkbox
```typescript
// Props: checked, onChange, label, disabled
```

### Switch / Toggle
```typescript
// Props: value, onValueChange, label, disabled
```

### RadioGroup
```typescript
// Props: options: { label, value }[], value, onChange
```

### DatePicker
```typescript
// Props: value, onChange, mode (date/time/datetime), minimumDate, maximumDate
// Gebruik @react-native-community/datetimepicker
```

### SearchBar
```typescript
// Props: value, onChangeText, placeholder, onSubmit, autoFocus
```

## Data Display

### ListItem
```typescript
// Standaard lijst item
// Props: title, subtitle, leftElement, rightElement, onPress, chevron
```

### SectionList
```typescript
// Gegroepeerde lijst met headers
// Props: sections: { title, data }[]
```

### EmptyState
```typescript
// Placeholder wanneer er geen data is
// Props: icon, title, description, actionLabel, onAction
```

### ErrorState
```typescript
// Error weergave met retry
// Props: title, description, onRetry
```

### ProgressBar
```typescript
// Voortgangsindicator
// Props: progress (0-1), color, height
```

## Implementatie Richtlijnen

1. **Elk component in eigen bestand** — `src/components/ui/Button.tsx`
2. **Props interface altijd exporteren** — voor type checking
3. **Theme kleuren via useTheme()** — nooit hardcoded kleuren
4. **Accessibility labels** — op elk interactief element
5. **Pressable over TouchableOpacity** — betere press feedback API
6. **StyleSheet.create()** — voor statische styles, theme kleuren inline
7. **React.memo()** — voor componenten die vaak re-renderen in lijsten
8. **Barrel exports** — `src/components/ui/index.ts` exporteert alles
