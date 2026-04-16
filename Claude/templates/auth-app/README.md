# Auth App Template

## Beschrijving
App met volledige authenticatie flow — login, registratie, wachtwoord vergeten, profiel.

## Bevat
Alles van Tabs App, plus:
- Login / Register schermen
- Wachtwoord vergeten flow
- Protected routes (auth guard)
- Profiel beheer
- Supabase of Firebase auth integratie
- Secure token storage
- Onboarding schermen (optioneel)

## Navigatie Structuur
```
Stack (Root) — met Auth Guard
├── (auth)/                    → Onbeschermd
│   ├── login.tsx
│   ├── register.tsx
│   ├── forgot-password.tsx
│   └── onboarding.tsx
├── (tabs)/                    → Beschermd (vereist login)
│   ├── Home
│   ├── Search
│   └── Profile → Edit Profile
└── Modal screens
```

## Extra Dependencies
- @supabase/supabase-js (of firebase)
- expo-secure-store
- expo-local-authentication (biometrics)
- react-hook-form + zod

## Extra Bestanden
```
src/
├── hooks/
│   └── useAuth.ts            → Auth hook (login, logout, register)
├── services/
│   ├── supabase.ts           → Supabase client setup
│   └── authService.ts        → Auth business logic
├── components/forms/
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   └── ForgotPasswordForm.tsx
└── types/
    └── auth.types.ts
```

## Wanneer Gebruiken
- Apps die een account vereisen
- SaaS/productiviteit apps
- Community/social apps
- Apps met gepersonaliseerde content
