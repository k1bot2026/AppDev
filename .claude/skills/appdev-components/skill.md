---
name: appdev:components
description: List all components with usage counts
allowed-tools: Bash, Read, Glob, Grep
disable-model-invocation: true
---

# List Components

Identify current app. Find all `.tsx` files in `components/` (excluding `.test.tsx`).

For each component:
1. Get name from filename
2. Count usage: `grep -r "from.*<ComponentName>" --include="*.tsx"` in `app/` and `components/`
3. Has test? Check for matching `.test.tsx`

Display:
```
| Component | Path | Usage | Has Test |
|---|---|---|---|
| Button | components/ui/Button.tsx | 12 | ✓ |
| Card | components/shared/Card.tsx | 5 | ✗ |
```

Suggest: "Components with 0 usage may be dead code. Components without tests need attention."
