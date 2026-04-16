# Shared Resources

Gedeelde code die gebruikt kan worden in meerdere apps.

## Gebruik

Kopieer bestanden naar je app project en pas ze aan naar je thema. Deze bestanden zijn **templates** — niet bedoeld om direct te importeren uit de Shared map (Expo kan niet buiten de project root importeren).

```bash
# Kopieer een component naar je app
cp Shared/components/Button.tsx Apps/MijnApp/src/components/ui/Button.tsx
```

## Inhoud

### `/components`
- `Button.tsx` — Volledig gestylde button met varianten, sizes, loading state, haptics en animaties

### `/hooks`
- `useTheme.ts` — Theme context + types + default waarden voor spacing, radius en typografie

### `/utils`
- `helpers.ts` — Veelgebruikte utility functies: formatting, validatie, platform checks, async helpers

### `/assets`
- `icons/` — Gedeelde icon assets
- `fonts/` — Gedeelde font bestanden
