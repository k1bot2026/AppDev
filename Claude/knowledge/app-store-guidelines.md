# App Store Guidelines Skill

## Apple App Store (iOS)

### Veelvoorkomende Redenen voor Rejection
1. **Crashes en bugs** — App crasht bij review
2. **Incomplete info** — Ontbrekende privacy policy, screenshots, beschrijvingen
3. **Broken links** — Niet-werkende URLs in de app
4. **Placeholder content** — Lorem ipsum of test data
5. **Misleading metadata** — Screenshots die niet matchen met app
6. **Login vereist zonder demo account** — Reviewer kan niet inloggen
7. **Geen duidelijk doel** — App doet niets nuttigs
8. **Privacy issues** — Data collectie zonder uitleg
9. **In-app purchases buiten Apple** — Betalingen niet via Apple
10. **Gebruik van private APIs** — Niet-publieke iOS APIs

### App Store Screenshots Formaten
| Device | Resolutie | Vereist |
|---|---|---|
| iPhone 6.9" | 1320 x 2868 | Ja (nieuw) |
| iPhone 6.7" | 1290 x 2796 | Ja |
| iPhone 6.5" | 1284 x 2778 | Ja |
| iPhone 5.5" | 1242 x 2208 | Ja |
| iPad Pro 13" | 2064 x 2752 | Als tablet support |
| iPad Pro 12.9" | 2048 x 2732 | Als tablet support |

### Privacy Vereisten
- **Privacy Policy URL** — Verplicht voor alle apps
- **App Privacy Labels** — Beschrijf welke data je verzamelt in App Store Connect
- **NSUsageDescription** — Leg uit WAAROM je permissions nodig hebt
- **ATT (App Tracking Transparency)** — Vereist voor tracking/advertising

## Google Play Store (Android)

### Content Rating
- Vul de IARC questionnaire eerlijk in
- Rating bepaalt in welke landen je app beschikbaar is

### Data Safety Section
- Beschrijf alle data die je app verzamelt
- Geef aan of data gedeeld wordt met derden
- Vermeld data encryptie en verwijderingsbeleid

### Target API Level
- Google vereist een minimum target SDK versie
- Expo houdt dit automatisch bij in managed workflow

### App Signing
- Gebruik **Google Play App Signing** (aanbevolen)
- Upload key (jij) → Signing key (Google)
- Bewaar je upload keystore VEILIG

## Universele Checklist Pre-Submission

### Content
- [ ] Geen placeholder/test content
- [ ] Alle teksten proofread
- [ ] Links werken
- [ ] Afbeeldingen laden correct

### Functionaliteit
- [ ] Alle features werken op production API
- [ ] Error handling voor netwerk issues
- [ ] Offline gedrag is acceptabel
- [ ] Deep links werken (indien van toepassing)

### Privacy & Security
- [ ] Privacy Policy URL is live en correct
- [ ] Permissions worden uitgelegd aan gebruiker
- [ ] Sensitive data is encrypted (SecureStore)
- [ ] Geen hardcoded API keys

### Assets
- [ ] App icon in alle vereiste formaten
- [ ] Splash screen geconfigureerd
- [ ] Screenshots voor alle vereiste device sizes
- [ ] App beschrijving (kort + lang)
- [ ] Keywords/tags ingevuld

### Technical
- [ ] Geen console.log statements in productie
- [ ] Error tracking geconfigureerd (Sentry)
- [ ] Performance acceptable (< 2s cold start)
- [ ] App grootte reasonable (< 50MB voor download)
