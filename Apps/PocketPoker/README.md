# PocketPoker

A local-network poker chip tracker for in-person games. Your phone replaces physical chips — no internet required.

## What It Does

- Host creates a game; players join via mDNS (auto-discovered on the same WiFi) or manual IP entry
- Physical mode: a designated dealer taps "Reveal Flop / Turn / River" to advance phases; declares the winner manually
- Chip stacks are tracked in real-time across all connected devices
- Stats and player profile persist between sessions via SQLite

## Running Locally

```bash
# Install dependencies
npm install

# Start Expo dev server
npx expo start

# Type check
npm run typecheck

# Tests
npm test
```

## Key Directories

| Path | Description |
|------|-------------|
| `app/` | Expo Router screens (file-based routing) |
| `engine/` | Pure TypeScript game state machine (no React deps) |
| `net/host/` | TCP server, mDNS advertiser, session orchestrator |
| `net/client/` | TCP client, mDNS discovery, client session |
| `components/` | React Native UI components (`ui/` atoms, `shared/` composites) |
| `stores/` | Zustand stores (UI state + game/network state) |
| `services/` | SQLite helpers (profile, stats) |
| `hooks/` | React hooks (theme, forms, game events) |
| `constants/` | Design tokens (colors, typography, spacing, radii, motion) |

## Tech Stack

- React Native + Expo SDK 54
- TypeScript 5.9
- Expo Router 6 (file-based navigation)
- Zustand (state management)
- fast-json-patch (efficient state sync)
- react-native-tcp-socket (LAN transport)
- react-native-zeroconf (mDNS)
- expo-sqlite (local persistence)
- Jest 29 + jest-expo 54 (testing)

## Known Gaps (Post-M1)

- **Card selection UI** — physical mode currently tracks chips only; no card renderer
- **Virtual deck** — dealt cards visible on each player's screen (Milestone 2)
- **Tracked mode** — AI-assisted win probability + action history (Milestone 3)
- **Side pot UI** — side pots are computed but not yet displayed distinctly in the UI
- **PIN entry UX** — join-via-PIN uses `Alert.prompt` (iOS only in M1); needs proper modal in M2

## Design Doc

See `docs/plans/2026-04-16-pocketpoker-m1-plan.md` for the full Milestone 1 specification.
