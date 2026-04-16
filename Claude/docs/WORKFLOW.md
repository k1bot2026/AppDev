# AppDev Workflow

## Overzicht

```
┌─────────────────────────────────────────────────────────┐
│                    /appdev:new-app                       │
│                         │                               │
│                    ┌────▼────┐                          │
│                    │ INTAKE  │ ← Gesprek met gebruiker  │
│                    └────┬────┘                          │
│                         │                               │
│                    ┌────▼────┐                          │
│                    │  SETUP  │ ← Expo project + deps    │
│                    └────┬────┘                          │
│                         │                               │
│              ┌──────────▼──────────┐                    │
│              │    DESIGN SYSTEM    │ ← Kleuren, fonts   │
│              └──────────┬──────────┘                    │
│                         │                               │
│              ┌──────────▼──────────┐                    │
│              │     NAVIGATIE       │ ← Routes, tabs     │
│              └──────────┬──────────┘                    │
│                         │                               │
│         ┌───────────────▼───────────────┐               │
│         │     PER SCHERM CYCLUS         │               │
│         │  ┌─────────┐  ┌───────────┐  │               │
│         │  │ Design  │→ │ Implement │  │               │
│         │  └─────────┘  └─────┬─────┘  │               │
│         │                     │         │               │
│         │  ┌─────────┐  ┌────▼──────┐  │               │
│         │  │Feedback │← │  Review   │  │               │
│         │  └────┬────┘  └───────────┘  │               │
│         │       │ (herhaal tot goed)    │               │
│         └───────┼───────────────────────┘               │
│                 │                                       │
│         ┌───────▼───────┐                               │
│         │    TESTING    │ ← QA Agent                    │
│         └───────┬───────┘                               │
│                 │                                       │
│         ┌───────▼───────┐                               │
│         │    POLISH     │ ← Animaties, edge cases       │
│         └───────┬───────┘                               │
│                 │                                       │
│         ┌───────▼───────┐                               │
│         │     BUILD     │ ← Production build            │
│         └───────────────┘                               │
└─────────────────────────────────────────────────────────┘
```

## Fase Details

### 1. Intake (Lead Agent)
- **Duur**: 5-15 minuten
- **Input**: Gebruiker beschrijft het app idee
- **Output**: Project Brief (`project-brief.md`)
- **Deliverable**: Gedocumenteerd concept met features, doelgroep, design richting

### 2. Setup (Frontend Developer Agent)
- **Duur**: 2-5 minuten
- **Input**: Project Brief
- **Output**: Werkend Expo project met dependencies
- **Deliverable**: App start in simulator, lege schermen

### 3. Design System (UI/UX Designer Agent)
- **Duur**: 10-20 minuten
- **Input**: Design richting uit brief
- **Output**: `src/theme/` volledig geconfigureerd
- **Deliverable**: Kleuren, typografie, spacing, iconen gekozen

### 4. Navigatie (Frontend Developer Agent)
- **Duur**: 5-10 minuten
- **Input**: Schermen overzicht uit brief
- **Output**: Navigatie structuur (tabs/stacks/drawers)
- **Deliverable**: Alle routes bestaan, navigatie werkt

### 5. Per Scherm Cyclus (Team)
- **Duur**: 15-45 minuten per scherm
- **Substappen**:
  1. UI/UX Designer maakt wireframe + specs
  2. Frontend Developer implementeert het scherm
  3. Gebruiker bekijkt live preview
  4. Feedback → iteratie
- **Deliverable**: Werkend, styled scherm

### 6. Testing (QA Tester Agent)
- **Duur**: 10-20 minuten
- **Input**: Voltooide schermen
- **Output**: Test rapport + bug lijst
- **Deliverable**: Gevalideerde app op beide platforms

### 7. Polish (Team)
- **Duur**: 15-30 minuten
- **Input**: Test rapport, feedback
- **Output**: Gepolijste app
- **Deliverable**: Animaties, loading states, error handling, edge cases

### 8. Build (DevOps Agent)
- **Duur**: 10-30 minuten (build time via EAS)
- **Input**: Gepolijste app
- **Output**: Productie builds
- **Deliverable**: .ipa (iOS) en .aab (Android) bestanden

## Sessie Hervatten

Bij `/appdev:APPNAAM`:

1. Claude leest alle `.claude/` bestanden
2. Geeft een samenvatting: "Welkom terug bij [APPNAAM]. Hier is waar we gebleven waren..."
3. Toont openstaande todo's
4. Vraagt wat de gebruiker wil doen
5. Start dev server + simulator

## Tips

- **Klein beginnen** — Bouw eerst de core feature, voeg later meer toe
- **Vaak previewen** — Bekijk de app na elke wijziging
- **Feedback geven** — Hoe specifieker, hoe beter het resultaat
- **Sessies bewaren** — Claude onthoudt alles via de session log
- **Screenshots** — Verwijs naar wat je op het scherm ziet
