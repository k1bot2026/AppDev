# AppDev Commands Referentie

## App Beheer

### `/appdev:new-app`
Start de workflow voor een nieuwe app. De Lead Agent begint een intake gesprek om het volgende te bepalen:
- App concept en doel
- Doelgroep
- Platform (iOS/Android/beide)
- Kern features (MoSCoW)
- Design richting
- Backend vereisten

Na het intake gesprek wordt het Expo project aangemaakt, dependencies geïnstalleerd en de mapstructuur opgezet.

### `/appdev:APPNAAM`
Open een bestaande app en hervat de sessie. Claude laadt automatisch:
- `project-brief.md` — context en doelen
- `session-log.md` — wat er eerder is gedaan
- `todo.md` — openstaande taken
- `design-decisions.md` — eerdere keuzes

De dev server wordt gestart en de simulator geopend.

**Voorbeeld**: `/appdev:MijnWeerApp`

### `/appdev:list`
Toont alle apps in de `Apps/` directory met:
- App naam
- Laatst bewerkt datum
- Aantal schermen
- Huidige fase (design/development/testing)
- Open taken

### `/appdev:delete APPNAAM`
Verwijdert een app project. Vraagt om bevestiging voordat de map wordt verwijderd.

### `/appdev:status`
Toont de volledige status van het huidige project:
- Fase overzicht
- Voltooide taken
- Openstaande taken
- Volgende stappen

---

## Development

### `/appdev:preview`
Start de Expo development server en opent de standaard simulator (iOS op Mac). Hot reload is automatisch actief — elke code wijziging is direct zichtbaar.

### `/appdev:preview-ios`
Start specifiek de iOS Simulator. Vereist Xcode.

### `/appdev:preview-android`
Start specifiek de Android Emulator. Vereist Android Studio.

### `/appdev:preview-both`
Start zowel iOS Simulator als Android Emulator tegelijk.

### `/appdev:preview-stop`
Stopt de development server.

### `/appdev:reload`
Forceert een volledige reload van de app in de simulator (in plaats van hot reload).

---

## Design & UI

### `/appdev:design`
Start of hervat de design fase. De UI/UX Designer Agent neemt het over en werkt aan:
- Design systeem (kleuren, fonts, spacing)
- Scherm layouts (wireframes)
- Component specificaties
- Animatie planning

### `/appdev:screens`
Toont een overzicht van alle schermen met hun status:
- 📝 Ontworpen (wireframe klaar)
- 🔨 In ontwikkeling
- ✅ Voltooid
- 🧪 Getest

### `/appdev:add-screen NAAM`
Maakt een nieuw scherm aan. Claude:
1. Maakt het bestand aan in de juiste directory
2. Voegt het toe aan de navigatie
3. Maakt een basis template met theme support
4. Voegt het toe aan het schermen overzicht

**Voorbeeld**: `/appdev:add-screen ProductDetail`

### `/appdev:theme`
Toont het huidige thema (kleuren, fonts, spacing) en biedt opties om het aan te passen.

### `/appdev:components`
Toont alle beschikbare componenten in het project:
- Basis UI componenten
- Layout componenten
- Form componenten
- Custom componenten

### `/appdev:add-component NAAM`
Maakt een nieuw herbruikbaar component aan met:
- TypeScript interface
- Theme integratie
- Basis styling
- Export in barrel file

**Voorbeeld**: `/appdev:add-component ProductCard`

---

## Packages

### `/appdev:install PACKAGE`
Installeert een npm package. Gebruikt `npx expo install` voor Expo-compatible packages, `npm install` voor overige.

**Voorbeeld**: `/appdev:install @gorhom/bottom-sheet`

### `/appdev:uninstall PACKAGE`
Verwijdert een npm package.

### `/appdev:update`
Update alle dependencies naar de nieuwste compatible versies.

### `/appdev:deps`
Toont alle geïnstalleerde packages met versienummers.

---

## Testing & Kwaliteit

### `/appdev:test`
Runt de volledige test suite met Jest.

### `/appdev:test BESTAND`
Runt tests voor een specifiek bestand of patroon.

**Voorbeeld**: `/appdev:test Button`

### `/appdev:lint`
Runt ESLint en Prettier om code kwaliteit te controleren.

### `/appdev:lint-fix`
Runt ESLint en Prettier met auto-fix voor automatisch oplosbare issues.

### `/appdev:typecheck`
Runt de TypeScript compiler om type errors te vinden zonder te builden.

---

## Build & Deploy

### `/appdev:build-ios`
Start een iOS build via EAS Build (development profiel).

### `/appdev:build-android`
Start een Android build via EAS Build (development profiel).

### `/appdev:build-production`
Start productie builds voor beide platforms.

### `/appdev:export`
Exporteert het project voor handmatige deployment of archivering.

---

## Sessie & Documentatie

### `/appdev:todo`
Toont de todo lijst met taken gesorteerd op status (In Progress / Backlog / Done).

### `/appdev:todo-add TAAK`
Voegt een nieuwe taak toe aan de backlog.

**Voorbeeld**: `/appdev:todo-add "Dark mode implementeren"`

### `/appdev:log`
Toont de sessie geschiedenis — wat er per sessie is gedaan.

### `/appdev:decisions`
Toont het design decisions log — alle keuzes met rationale.

### `/appdev:brief`
Toont de project brief. Kan ook bewerkt worden.

### `/appdev:clean`
Ruimt caches op:
- Watchman cache
- Metro bundler cache
- React Native cache
- Expo cache

Met `--full` flag ook node_modules opnieuw installeren.

### `/appdev:help`
Toont dit document — alle beschikbare commands met beschrijving.
