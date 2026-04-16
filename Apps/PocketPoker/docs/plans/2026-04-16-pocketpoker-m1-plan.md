# PocketPoker Milestone 1 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Ship "Working poker HUD" — a React Native + Expo app where 2–8 friends on the same Wi-Fi can play a full night of physical-mode No-Limit Texas Hold'em with the app handling chip stacks, pot, blinds rotation, dealer button, and turn order. No physical chips required.

**Architecture:** Host-authoritative LAN networking (mDNS advertise + WebSockets over TCP). Pure-function game engine (TypeScript, framework-agnostic) mutated only on host. Clients are thin renderers over state snapshots + patches. Zustand for local UI state; SQLite for device-local player profile + lifetime stats. Expo Router for navigation, design-system-first UI.

**Tech Stack:** React Native 0.81, Expo SDK 54, TypeScript 5.9, Expo Router 6, Zustand 5, `react-native-zeroconf` (mDNS), `react-native-tcp-socket` (WS transport), `expo-sqlite`, `expo-haptics`, `expo-keep-awake`, Moti + Reanimated 3, Jest + `jest-expo` + React Native Testing Library.

**Scope (in):** Engine for physical-mode hands. mDNS+WS networking. State store. Screens: Home, Host Setup, Join, Lobby, Table (physical), Hand Summary, Stats, Settings. Design tokens + core components. SQLite stats. Pause-and-wait disconnect handling.

**Scope (out — later milestones):** Card selector, hand evaluator, tracked mode, virtual deck, Omaha, tournament timer, hotspot fallback, host migration, store submission.

**Working directory:** `/Volumes/ProjectData/AppDev/Apps/PocketPoker/`

**Commit convention:** All commits from this plan use scope `pocketpoker`, e.g. `feat(pocketpoker): add engine betting reducer`. Each task ends with a `git commit` step — never batch.

**Testing discipline:** TDD on the engine (Phase 1) — every reducer rule starts with a failing test. UI components get behavior tests (not visual regression) via RNTL. Integration/smoke testing is manual per the design doc.

---

## Table of Contents

- **Phase 0 — Foundation** (Tasks 1–5): Expo Router, tsconfig paths, Jest config, design tokens expansion.
- **Phase 1 — Engine** (Tasks 6–15): Pure reducer for physical-mode hands.
- **Phase 2 — Network** (Tasks 16–22): mDNS + WS + patch pipeline.
- **Phase 3 — State & Persistence** (Tasks 23–26): Zustand stores + SQLite.
- **Phase 4 — Design System** (Tasks 27–31): Theme, Button, ChipStack, Seat, Pot.
- **Phase 5 — Screens** (Tasks 32–38): Home, Host Setup, Join, Lobby, Table, Hand Summary, Stats/Settings.
- **Phase 6 — Integration & Smoke** (Tasks 39–41): Wire it all together, manual smoke pass.

**Prerequisite (already done this session):** Dev deps installed with `--legacy-peer-deps` to resolve React 19 / `react-test-renderer` peer conflict. If the tree is ever blown away, the recovery command is:

```bash
cd /Volumes/ProjectData/AppDev/Apps/PocketPoker
npm install --legacy-peer-deps
```

---

## Phase 0 — Foundation

### Task 1: Switch entry point to Expo Router

**Files:**
- Modify: `package.json` (the `main` field)
- Delete: `App.tsx`
- Delete: `index.ts`
- Create: `app/_layout.tsx`
- Create: `app/index.tsx`

**Step 1: Install expo-router runtime deps (already present via template; verify)**

Run:

```bash
cd /Volumes/ProjectData/AppDev/Apps/PocketPoker
npx expo install expo-router expo-linking expo-constants react-native-screens react-native-safe-area-context
```

Expected: "Dependencies are already up to date" or a couple of version alignments. If peer errors, append `--legacy-peer-deps`.

**Step 2: Update `package.json` main**

```json
{
  "main": "expo-router/entry",
  ...
}
```

Replace the existing `"main": "index.ts"` line.

**Step 3: Delete the old root entry files**

```bash
rm App.tsx index.ts
```

**Step 4: Create `app/_layout.tsx`**

```tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="light" />
    </>
  );
}
```

**Step 5: Create `app/index.tsx` (placeholder Home)**

```tsx
import { Text, View } from 'react-native';

export default function Home() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0A0A0A' }}>
      <Text style={{ color: '#F8FAFC', fontSize: 24 }}>PocketPoker</Text>
    </View>
  );
}
```

**Step 6: Smoke-test that it boots**

Run:

```bash
npx expo start --web --non-interactive &
sleep 5
curl -s http://localhost:8081 > /dev/null && echo "metro up"
kill %1
```

Expected: "metro up" printed. Then ctrl-C out of any leftover expo process.

**Step 7: Commit**

```bash
git add package.json app/
git rm App.tsx index.ts
git commit -m "feat(pocketpoker): switch entry point to expo-router"
```

---

### Task 2: Fix tsconfig path alias

**Files:**
- Modify: `tsconfig.json`

**Step 1: Change `@/*` mapping from `./src/*` to `./*`**

Replace the `paths` block in `tsconfig.json`:

```json
"paths": {
  "@/*": ["./*"]
}
```

The template defaulted to `./src/*` but the Expo Router convention used here keeps code at the app root (`app/`, `components/`, `stores/`, etc.).

**Step 2: Verify tsc is clean**

Run:

```bash
npx tsc --noEmit
```

Expected: no output, exit 0. If errors about missing modules, they'll be caught in later tasks.

**Step 3: Commit**

```bash
git add tsconfig.json
git commit -m "fix(pocketpoker): point @/* alias at app root instead of ./src"
```

---

### Task 3: Wire up Jest

**Files:**
- Create: `jest.config.js`
- Create: `jest.setup.ts`
- Modify: `package.json` (add `scripts.test` + jest config pointer)

**Step 1: Create `jest.config.js`**

```js
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEach: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|moti|react-native-reanimated)/)',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  testPathIgnorePatterns: ['/node_modules/', '/.expo/', '/ios/', '/android/'],
};
```

**Step 2: Create `jest.setup.ts`**

```ts
import '@testing-library/react-native/extend-expect';

// Reanimated requires this shim in tests
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

// expo-haptics no-ops in tests
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  selectionAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));
```

**Step 3: Add `test` script to `package.json`**

Extend the `scripts` block:

```json
"scripts": {
  "start": "expo start",
  "android": "expo start --android",
  "ios": "expo start --ios",
  "web": "expo start --web",
  "test": "jest",
  "test:watch": "jest --watch",
  "typecheck": "tsc --noEmit"
}
```

**Step 4: Write a smoke test to prove the config is live**

Create `__tests__/smoke.test.ts`:

```ts
describe('jest smoke', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2);
  });
});
```

**Step 5: Run it**

```bash
npm test -- __tests__/smoke.test.ts
```

Expected: 1 test passing, <2 s runtime.

**Step 6: Commit**

```bash
git add jest.config.js jest.setup.ts package.json __tests__/smoke.test.ts
git commit -m "test(pocketpoker): wire up jest-expo + RNTL"
```

---

### Task 4: Expand design tokens for dark Balatro theme

**Files:**
- Modify: `constants/colors.ts`
- Modify: `constants/typography.ts`
- Modify: `constants/spacing.ts`
- Create: `constants/radii.ts`
- Create: `constants/motion.ts`
- Create: `constants/theme.ts`
- Create: `constants/index.ts`

**Step 1: Expand `constants/colors.ts`**

```ts
// Balatro-inspired dark theme. All colors are raw values; consumers read from
// theme.colors (see theme.ts) so light-mode can be added later without churn.

export const palette = {
  // Base surfaces
  black: '#0A0A0A',
  ink: '#111114',
  surface: '#1A1A20',
  surfaceElevated: '#22222B',
  border: '#2E2E38',
  borderStrong: '#3A3A47',

  // Text
  text: '#F5F5F7',
  textMuted: '#A0A0AE',
  textSubtle: '#6B6B78',
  textInverse: '#0A0A0A',

  // Suits
  suitRed: '#F24B4B',      // hearts
  suitRedDim: '#8B1A1A',
  suitOrange: '#F08A2B',   // diamonds (differentiated from hearts for colorblind)
  suitOrangeDim: '#7A3E0D',
  suitBlack: '#111114',
  suitBlackBg: '#2A2A33',
  suitBlue: '#3C82F6',     // spades alt (colorblind-friendly)

  // Semantic
  accent: '#FFD66B',        // gold — pots, highlights
  accentDim: '#7A6320',
  success: '#3DDC97',
  warning: '#FFB72B',
  danger: '#F24B4B',
  info: '#3C82F6',

  // Chip denominations
  chip1: '#F5F5F7',
  chip5: '#F24B4B',
  chip25: '#3DDC97',
  chip100: '#111114',
  chip500: '#9B59FF',
  chip1000: '#FFD66B',

  // Felt
  felt: '#0E2C1F',          // deep poker-green for physical-mode layout
  feltHighlight: '#1C4A35',

  // Overlays
  overlayScrim: 'rgba(0,0,0,0.6)',
  overlaySoft: 'rgba(0,0,0,0.3)',
} as const;

export type PaletteKey = keyof typeof palette;
```

**Step 2: Expand `constants/typography.ts`**

```ts
// Type scale tuned for phone + Balatro-style chunky display text.

export const typography = {
  display: { fontSize: 44, lineHeight: 48, fontWeight: '900' as const, letterSpacing: -0.5 },
  heading1: { fontSize: 32, lineHeight: 40, fontWeight: '800' as const },
  heading2: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
  heading3: { fontSize: 20, lineHeight: 28, fontWeight: '600' as const },
  bodyLarge: { fontSize: 18, lineHeight: 26, fontWeight: '500' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const, letterSpacing: 0.2 },
  mono: { fontSize: 16, lineHeight: 24, fontFamily: 'Courier', fontWeight: '600' as const },
  pot: { fontSize: 28, lineHeight: 32, fontWeight: '900' as const, letterSpacing: -0.3 },
} as const;

export type TypographyToken = keyof typeof typography;
```

**Step 3: Extend `constants/spacing.ts`**

```ts
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
} as const;

export type SpacingToken = keyof typeof spacing;
```

**Step 4: Create `constants/radii.ts`**

```ts
export const radii = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  pill: 999,
  card: 14,
  chip: 999,
} as const;

export type RadiusToken = keyof typeof radii;
```

**Step 5: Create `constants/motion.ts`**

```ts
// Centralised animation timings and springs.

export const motion = {
  durations: {
    instant: 80,
    fast: 150,
    base: 220,
    slow: 320,
    slower: 480,
  },
  springs: {
    // Balatro-ish satisfying but not bouncy-cartoon
    snappy: { damping: 18, stiffness: 260, mass: 0.9 },
    gentle: { damping: 22, stiffness: 160, mass: 1 },
    chunky: { damping: 14, stiffness: 220, mass: 1.2 },
  },
} as const;
```

**Step 6: Create `constants/theme.ts`**

```ts
import { palette } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';
import { radii } from './radii';
import { motion } from './motion';

export const theme = {
  colors: {
    background: palette.black,
    surface: palette.surface,
    surfaceElevated: palette.surfaceElevated,
    border: palette.border,
    borderStrong: palette.borderStrong,
    text: palette.text,
    textMuted: palette.textMuted,
    textSubtle: palette.textSubtle,
    textInverse: palette.textInverse,
    accent: palette.accent,
    success: palette.success,
    warning: palette.warning,
    danger: palette.danger,
    info: palette.info,
    felt: palette.felt,
    feltHighlight: palette.feltHighlight,
    overlayScrim: palette.overlayScrim,
    overlaySoft: palette.overlaySoft,
    suits: {
      hearts: palette.suitRed,
      diamonds: palette.suitOrange,
      spades: palette.text,
      clubs: palette.text,
    },
    chips: {
      1: palette.chip1,
      5: palette.chip5,
      25: palette.chip25,
      100: palette.chip100,
      500: palette.chip500,
      1000: palette.chip1000,
    },
  },
  typography,
  spacing,
  radii,
  motion,
} as const;

export type Theme = typeof theme;
```

**Step 7: Create `constants/index.ts` barrel**

```ts
export * from './colors';
export * from './typography';
export * from './spacing';
export * from './radii';
export * from './motion';
export * from './theme';
```

**Step 8: Typecheck and commit**

```bash
npx tsc --noEmit
git add constants/
git commit -m "feat(pocketpoker): expand design tokens for dark Balatro theme"
```

---

### Task 5: Install feature dependencies for M1

**Files:**
- Modify: `package.json` (via `expo install`)

**Step 1: Install native + data libs**

```bash
cd /Volumes/ProjectData/AppDev/Apps/PocketPoker
npx expo install expo-sqlite expo-keep-awake react-native-zeroconf react-native-tcp-socket --legacy-peer-deps
```

Expected: 4 packages installed with Expo-compat versions.

**Step 2: Install pure JS utilities**

```bash
npm install --save fast-json-patch nanoid --legacy-peer-deps
npm install --save-dev @types/node --legacy-peer-deps
```

- `fast-json-patch`: RFC-6902 patches for host→client state deltas.
- `nanoid`: short, URL-safe IDs for games/players/hands.
- `@types/node`: for host-side crypto typings.

**Step 3: Record a sanity check**

Create `__tests__/deps.test.ts`:

```ts
describe('deps', () => {
  it('fast-json-patch is importable', async () => {
    const mod = await import('fast-json-patch');
    expect(typeof mod.applyPatch).toBe('function');
  });

  it('nanoid generates unique-ish ids', async () => {
    const { nanoid } = await import('nanoid');
    const a = nanoid();
    const b = nanoid();
    expect(a).not.toEqual(b);
    expect(a.length).toBeGreaterThan(10);
  });
});
```

**Step 4: Run the test**

```bash
npm test -- __tests__/deps.test.ts
```

Expected: 2 tests pass.

**Step 5: Commit**

```bash
git add package.json package-lock.json __tests__/deps.test.ts
git commit -m "feat(pocketpoker): install M1 feature deps (sqlite, zeroconf, tcp-socket, json-patch)"
```

---

## Phase 1 — Engine

The engine is the most important code in the app. It's pure: no React, no async, no side effects. Lives under `engine/` at the app root. Test-driven: every reducer rule starts with a failing fixture.

All engine files are pure TypeScript. No React imports. No `react-native` imports. No `expo-*` imports.

### Task 6: Engine types

**Files:**
- Create: `engine/types.ts`
- Create: `engine/index.ts`

**Step 1: Create `engine/types.ts`**

```ts
// Pure types. No imports from React or anything with side effects.

export type Suit = 'h' | 'd' | 's' | 'c';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'T' | 'J' | 'Q' | 'K' | 'A';

export type Card = `${Rank}${Suit}`; // e.g. 'Ah', 'Td'

export type PlayerId = string;

export type Seat = {
  seatIndex: number;           // 0..7
  playerId: PlayerId;
  displayName: string;
  avatarId: string;
  color: string;
  stack: number;               // chips in front of the player (not including currentBet)
  currentBet: number;          // chips pushed forward in the active betting round
  status: 'active' | 'folded' | 'allIn' | 'sittingOut' | 'disconnected';
  holeCards?: [Card, Card];    // unused in physical mode; reserved for future modes
  hasActedThisRound: boolean;  // reset each betting round
};

export type SidePot = {
  amount: number;
  eligibleSeats: number[];
};

export type Phase =
  | 'lobby'
  | 'hand_setup'
  | 'preflop'
  | 'flop'
  | 'turn'
  | 'river'
  | 'showdown'
  | 'paused'
  | 'ended';

export type Mode = 'physical' | 'virtual' | 'tracked';

export type GameConfig = {
  blinds: { sb: number; bb: number };
  ante: number;
  startingStack: number;
  maxPlayers: number;
  mode: Mode;
};

export type ActionRecord = {
  handNumber: number;
  phase: Phase;
  seatIndex: number;
  kind: IntentKind;
  amount?: number;
  timestamp: number;
};

export type GameState = {
  gameId: string;
  phase: Phase;
  config: GameConfig;
  seats: (Seat | null)[];      // fixed length 8
  dealerSeat: number;
  smallBlindSeat: number;
  bigBlindSeat: number;
  actingSeat: number | null;
  pot: { main: number; sidePots: SidePot[] };
  currentBet: number;
  minRaise: number;
  lastAggressorSeat: number | null;
  board: { flop?: [Card, Card, Card]; turn?: Card; river?: Card };
  deck?: Card[];               // virtual mode only
  handNumber: number;
  actionHistory: ActionRecord[];
  pausedReason?: { type: 'disconnect' | 'manual'; playerIds: PlayerId[] };
  previousState?: GameState;   // snapshot taken at hand start for undo; cleared between hands
};

// ---- Intents (client → host) ----

export type IntentKind =
  | 'JOIN'
  | 'LEAVE'
  | 'SIT_DOWN'
  | 'READY'
  | 'START_HAND'
  | 'CHECK'
  | 'CALL'
  | 'RAISE'
  | 'FOLD'
  | 'ALL_IN'
  | 'ADVANCE_PHASE'      // dealer "laid out flop/turn/river" (physical)
  | 'DECLARE_WINNER'     // dealer winner pick (physical)
  | 'UNDO_LAST_HAND'
  | 'PAUSE'
  | 'RESUME'
  | 'KICK'
  | 'ADJUST_STACK'       // host utility: manual chip correction
  | 'UPDATE_BLINDS';

export type Intent =
  | { kind: 'JOIN'; playerId: PlayerId; displayName: string; avatarId: string; color: string }
  | { kind: 'LEAVE'; playerId: PlayerId }
  | { kind: 'SIT_DOWN'; playerId: PlayerId; seatIndex: number }
  | { kind: 'READY'; playerId: PlayerId }
  | { kind: 'START_HAND' }
  | { kind: 'CHECK'; playerId: PlayerId }
  | { kind: 'CALL'; playerId: PlayerId }
  | { kind: 'RAISE'; playerId: PlayerId; amount: number } // amount = total bet, not delta
  | { kind: 'FOLD'; playerId: PlayerId }
  | { kind: 'ALL_IN'; playerId: PlayerId }
  | { kind: 'ADVANCE_PHASE'; playerId: PlayerId }
  | { kind: 'DECLARE_WINNER'; playerId: PlayerId; winnerSeatIndex: number }
  | { kind: 'UNDO_LAST_HAND'; playerId: PlayerId }
  | { kind: 'PAUSE'; playerId: PlayerId; reason: 'manual' | 'disconnect'; affectedPlayerIds?: PlayerId[] }
  | { kind: 'RESUME'; playerId: PlayerId }
  | { kind: 'KICK'; playerId: PlayerId; targetPlayerId: PlayerId }
  | { kind: 'ADJUST_STACK'; playerId: PlayerId; targetSeatIndex: number; delta: number }
  | { kind: 'UPDATE_BLINDS'; playerId: PlayerId; sb: number; bb: number; ante: number };

// ---- Events (host → clients, informational) ----

export type GameEvent =
  | { kind: 'PLAYER_JOINED'; playerId: PlayerId }
  | { kind: 'PLAYER_LEFT'; playerId: PlayerId }
  | { kind: 'HAND_STARTED'; handNumber: number }
  | { kind: 'BET_POSTED'; seatIndex: number; amount: number; reason: 'blind_small' | 'blind_big' | 'ante' }
  | { kind: 'ACTION_TAKEN'; seatIndex: number; kind: IntentKind; amount?: number }
  | { kind: 'PHASE_ADVANCED'; from: Phase; to: Phase }
  | { kind: 'POT_AWARDED'; winnerSeatIndex: number; amount: number }
  | { kind: 'HAND_ENDED'; handNumber: number }
  | { kind: 'PAUSED'; reason: string }
  | { kind: 'RESUMED' }
  | { kind: 'ERROR'; code: string; message: string };

// ---- Reducer contract ----

export type ReduceResult =
  | { ok: true; state: GameState; events: GameEvent[] }
  | { ok: false; error: { code: string; message: string } };
```

**Step 2: Create `engine/index.ts` barrel**

```ts
export * from './types';
// More exports are added as each reducer ships.
```

**Step 3: Typecheck**

```bash
npx tsc --noEmit
```

Expected: clean.

**Step 4: Commit**

```bash
git add engine/
git commit -m "feat(pocketpoker): add engine core types (Card, Seat, Intent, GameState)"
```

---

### Task 7: Engine — initial state + seat management

**Files:**
- Create: `engine/init.ts`
- Create: `engine/seats.ts`
- Create: `engine/__tests__/init.test.ts`
- Create: `engine/__tests__/seats.test.ts`
- Modify: `engine/index.ts`

**Step 1: Write failing test `engine/__tests__/init.test.ts`**

```ts
import { createInitialState } from '../init';

describe('createInitialState', () => {
  it('creates a lobby-phase game with empty seats', () => {
    const state = createInitialState({
      gameId: 'game-1',
      config: {
        blinds: { sb: 5, bb: 10 },
        ante: 0,
        startingStack: 1000,
        maxPlayers: 8,
        mode: 'physical',
      },
    });

    expect(state.phase).toBe('lobby');
    expect(state.seats.length).toBe(8);
    expect(state.seats.every((s) => s === null)).toBe(true);
    expect(state.pot).toEqual({ main: 0, sidePots: [] });
    expect(state.handNumber).toBe(0);
    expect(state.dealerSeat).toBe(0);
    expect(state.actionHistory).toEqual([]);
  });
});
```

Run: `npm test -- engine/__tests__/init.test.ts` — expect FAIL (module missing).

**Step 2: Implement `engine/init.ts`**

```ts
import type { GameConfig, GameState } from './types';

export type CreateInitialStateInput = {
  gameId: string;
  config: GameConfig;
};

export function createInitialState({ gameId, config }: CreateInitialStateInput): GameState {
  return {
    gameId,
    phase: 'lobby',
    config,
    seats: Array.from({ length: 8 }, () => null),
    dealerSeat: 0,
    smallBlindSeat: 0,
    bigBlindSeat: 0,
    actingSeat: null,
    pot: { main: 0, sidePots: [] },
    currentBet: 0,
    minRaise: config.blinds.bb,
    lastAggressorSeat: null,
    board: {},
    handNumber: 0,
    actionHistory: [],
  };
}
```

Re-run — expect PASS.

**Step 3: Write failing tests `engine/__tests__/seats.test.ts`**

```ts
import { createInitialState } from '../init';
import { applyJoin, applySitDown, applyLeave } from '../seats';

const baseConfig = {
  blinds: { sb: 5, bb: 10 },
  ante: 0,
  startingStack: 1000,
  maxPlayers: 8,
  mode: 'physical' as const,
};

describe('applyJoin', () => {
  it('returns ok with a player registered (no seat yet)', () => {
    const state = createInitialState({ gameId: 'g', config: baseConfig });
    const result = applyJoin(state, {
      kind: 'JOIN',
      playerId: 'p1',
      displayName: 'Alice',
      avatarId: 'a1',
      color: '#fff',
    });
    expect(result.ok).toBe(true);
    // JOIN alone does not seat the player — SIT_DOWN does.
  });
});

describe('applySitDown', () => {
  it('puts a player in an empty seat with starting stack', () => {
    const state = createInitialState({ gameId: 'g', config: baseConfig });
    const joined = applyJoin(state, {
      kind: 'JOIN', playerId: 'p1', displayName: 'A', avatarId: 'a', color: '#f00',
    });
    if (!joined.ok) throw new Error('join failed');
    const sat = applySitDown(joined.state, { kind: 'SIT_DOWN', playerId: 'p1', seatIndex: 3 });
    if (!sat.ok) throw new Error('sit failed');
    expect(sat.state.seats[3]).toMatchObject({
      seatIndex: 3,
      playerId: 'p1',
      displayName: 'A',
      stack: 1000,
      status: 'active',
      currentBet: 0,
    });
  });

  it('rejects seating a second player in an occupied seat', () => {
    const state = createInitialState({ gameId: 'g', config: baseConfig });
    const s1 = applyJoin(state, { kind: 'JOIN', playerId: 'p1', displayName: 'A', avatarId: 'a', color: '#f00' });
    const s2 = applySitDown(s1.ok ? s1.state : state, { kind: 'SIT_DOWN', playerId: 'p1', seatIndex: 3 });
    const s3 = applyJoin(s2.ok ? s2.state : state, { kind: 'JOIN', playerId: 'p2', displayName: 'B', avatarId: 'a', color: '#0f0' });
    const res = applySitDown(s3.ok ? s3.state : state, { kind: 'SIT_DOWN', playerId: 'p2', seatIndex: 3 });
    expect(res.ok).toBe(false);
  });

  it('rejects seating when lobby has hit maxPlayers', () => {
    const small = createInitialState({ gameId: 'g', config: { ...baseConfig, maxPlayers: 2 } });
    let s = small;
    for (let i = 0; i < 2; i++) {
      const j = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: String(i), avatarId: 'a', color: '#fff' });
      if (!j.ok) throw new Error();
      const k = applySitDown(j.state, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i });
      if (!k.ok) throw new Error();
      s = k.state;
    }
    const j = applyJoin(s, { kind: 'JOIN', playerId: 'p3', displayName: 'C', avatarId: 'a', color: '#fff' });
    expect(j.ok).toBe(true);
    const k = applySitDown(j.ok ? j.state : s, { kind: 'SIT_DOWN', playerId: 'p3', seatIndex: 2 });
    expect(k.ok).toBe(false);
  });
});

describe('applyLeave', () => {
  it('removes a player from a seat in lobby phase', () => {
    const state = createInitialState({ gameId: 'g', config: baseConfig });
    const j = applyJoin(state, { kind: 'JOIN', playerId: 'p1', displayName: 'A', avatarId: 'a', color: '#fff' });
    const s = applySitDown(j.ok ? j.state : state, { kind: 'SIT_DOWN', playerId: 'p1', seatIndex: 3 });
    const leave = applyLeave(s.ok ? s.state : state, { kind: 'LEAVE', playerId: 'p1' });
    expect(leave.ok).toBe(true);
    if (leave.ok) expect(leave.state.seats[3]).toBeNull();
  });
});
```

Run: fails (module missing).

**Step 4: Implement `engine/seats.ts`**

```ts
import type { GameState, Intent, ReduceResult, Seat } from './types';

// In-lobby registry (currently implicit: we just count seated players + pending
// JOINs). For M1 we represent JOIN as a no-op state change (players bind to a
// seat immediately via SIT_DOWN). This keeps the store simpler.

export function applyJoin(
  state: GameState,
  _intent: Extract<Intent, { kind: 'JOIN' }>,
): ReduceResult {
  // JOIN is idempotent — registration is implicit through SIT_DOWN.
  return { ok: true, state, events: [{ kind: 'PLAYER_JOINED', playerId: _intent.playerId }] };
}

export function applySitDown(
  state: GameState,
  intent: Extract<Intent, { kind: 'SIT_DOWN' }>,
): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Can only sit down in lobby' } };
  }
  const { seatIndex, playerId } = intent;
  if (seatIndex < 0 || seatIndex >= state.seats.length) {
    return { ok: false, error: { code: 'INVALID_SEAT', message: 'Seat out of range' } };
  }
  if (state.seats[seatIndex] !== null) {
    return { ok: false, error: { code: 'SEAT_OCCUPIED', message: 'Seat is taken' } };
  }
  const occupied = state.seats.filter((s) => s !== null).length;
  if (occupied >= state.config.maxPlayers) {
    return { ok: false, error: { code: 'TABLE_FULL', message: 'Table is full' } };
  }
  const seat: Seat = {
    seatIndex,
    playerId,
    displayName: _displayName(state, playerId) ?? 'Player',
    avatarId: 'default',
    color: '#FFD66B',
    stack: state.config.startingStack,
    currentBet: 0,
    status: 'active',
    hasActedThisRound: false,
  };
  const seats = [...state.seats];
  seats[seatIndex] = seat;
  return { ok: true, state: { ...state, seats }, events: [] };
}

export function applyLeave(
  state: GameState,
  intent: Extract<Intent, { kind: 'LEAVE' }>,
): ReduceResult {
  const idx = state.seats.findIndex((s) => s?.playerId === intent.playerId);
  if (idx < 0) {
    return { ok: true, state, events: [] }; // no-op
  }
  if (state.phase !== 'lobby') {
    // Mid-hand leaves are modeled as "sitting out" to preserve the active hand.
    const seats = [...state.seats];
    const seat = seats[idx]!;
    seats[idx] = { ...seat, status: 'sittingOut' };
    return { ok: true, state: { ...state, seats }, events: [{ kind: 'PLAYER_LEFT', playerId: intent.playerId }] };
  }
  const seats = [...state.seats];
  seats[idx] = null;
  return { ok: true, state: { ...state, seats }, events: [{ kind: 'PLAYER_LEFT', playerId: intent.playerId }] };
}

// We don't yet persist displayName at JOIN time (see comment on applyJoin).
// SIT_DOWN uses a provisional name; clients can refine via a future profile sync.
function _displayName(_state: GameState, _playerId: string): string | undefined {
  return undefined;
}
```

**Step 5: Run tests**

```bash
npm test -- engine/__tests__/init.test.ts engine/__tests__/seats.test.ts
```

Expected: all pass.

**Step 6: Export from `engine/index.ts`**

Append:

```ts
export * from './init';
export * from './seats';
```

**Step 7: Commit**

```bash
git add engine/init.ts engine/seats.ts engine/__tests__/init.test.ts engine/__tests__/seats.test.ts engine/index.ts
git commit -m "feat(pocketpoker): engine initial state + join/sit/leave"
```

---

### Task 8: Engine — hand setup (blinds + dealer rotation)

**Files:**
- Create: `engine/rotation.ts`
- Create: `engine/handSetup.ts`
- Create: `engine/__tests__/handSetup.test.ts`
- Modify: `engine/index.ts`

**Step 1: Failing tests `engine/__tests__/handSetup.test.ts`**

```ts
import { createInitialState, applyJoin, applySitDown } from '..';
import { applyStartHand } from '../handSetup';

const cfg = {
  blinds: { sb: 5, bb: 10 },
  ante: 0,
  startingStack: 1000,
  maxPlayers: 8,
  mode: 'physical' as const,
};

function seatN(n: number) {
  let s = createInitialState({ gameId: 'g', config: cfg });
  for (let i = 0; i < n; i++) {
    const j = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' });
    if (!j.ok) throw new Error();
    const k = applySitDown(j.state, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i });
    if (!k.ok) throw new Error();
    s = k.state;
  }
  return s;
}

describe('applyStartHand', () => {
  it('rejects starting with fewer than 2 active seats', () => {
    const s = seatN(1);
    const r = applyStartHand(s, { kind: 'START_HAND' });
    expect(r.ok).toBe(false);
  });

  it('heads-up: dealer posts SB, other posts BB; dealer acts first preflop', () => {
    const s0 = seatN(2);
    const started = applyStartHand(s0, { kind: 'START_HAND' });
    if (!started.ok) throw new Error();
    const s = started.state;
    expect(s.phase).toBe('preflop');
    expect(s.dealerSeat).toBe(0);
    expect(s.smallBlindSeat).toBe(0); // heads-up exception: dealer == SB
    expect(s.bigBlindSeat).toBe(1);
    expect(s.seats[0]!.currentBet).toBe(5);
    expect(s.seats[1]!.currentBet).toBe(10);
    expect(s.seats[0]!.stack).toBe(995);
    expect(s.seats[1]!.stack).toBe(990);
    expect(s.currentBet).toBe(10);
    expect(s.minRaise).toBe(10);
    expect(s.actingSeat).toBe(0); // dealer/SB acts first preflop heads-up
    expect(s.pot.main).toBe(15);
  });

  it('3+ players: SB is left of dealer, BB is left of SB, UTG acts first preflop', () => {
    const s0 = seatN(4);
    const started = applyStartHand(s0, { kind: 'START_HAND' });
    if (!started.ok) throw new Error();
    const s = started.state;
    expect(s.dealerSeat).toBe(0);
    expect(s.smallBlindSeat).toBe(1);
    expect(s.bigBlindSeat).toBe(2);
    expect(s.actingSeat).toBe(3); // UTG (left of BB)
    expect(s.seats[1]!.currentBet).toBe(5);
    expect(s.seats[2]!.currentBet).toBe(10);
    expect(s.pot.main).toBe(15);
  });

  it('posts antes if configured', () => {
    const cfgAnte = { ...cfg, ante: 2 };
    let s = createInitialState({ gameId: 'g', config: cfgAnte });
    for (let i = 0; i < 3; i++) {
      const j = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' });
      const k = applySitDown(j.ok ? j.state : s, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i });
      s = k.ok ? k.state : s;
    }
    const started = applyStartHand(s, { kind: 'START_HAND' });
    if (!started.ok) throw new Error();
    expect(started.state.pot.main).toBe(21); // 3 antes (6) + sb (5) + bb (10)
    expect(started.state.seats[0]!.stack).toBe(998);
  });

  it('increments handNumber and rotates dealer between hands', () => {
    const s0 = seatN(3);
    const r1 = applyStartHand(s0, { kind: 'START_HAND' });
    if (!r1.ok) throw new Error();
    // Fast-forward: manually simulate finished hand (handNumber will be bumped at showdown reset, but here we bump to test rotation).
    const after = {
      ...r1.state,
      phase: 'lobby' as const,
      seats: r1.state.seats.map((seat) => seat ? { ...seat, currentBet: 0, hasActedThisRound: false, status: 'active' as const } : null),
      pot: { main: 0, sidePots: [] },
      currentBet: 0,
      board: {},
      dealerSeat: (r1.state.dealerSeat + 1) % 3, // simulate rotation that applyStartHand will do next time
    };
    const r2 = applyStartHand(after, { kind: 'START_HAND' });
    if (!r2.ok) throw new Error();
    expect(r2.state.dealerSeat).toBe(1);
  });
});
```

Run: fails.

**Step 2: Implement `engine/rotation.ts`**

```ts
import type { GameState, Seat } from './types';

export function activeSeatIndices(state: GameState): number[] {
  return state.seats
    .map((s, i) => (s && (s.status === 'active' || s.status === 'allIn')) ? i : -1)
    .filter((i) => i >= 0);
}

export function inHandSeatIndices(state: GameState): number[] {
  // Seats still eligible to act this hand (not folded, not sitting out).
  return state.seats
    .map((s, i) => (s && s.status !== 'folded' && s.status !== 'sittingOut' && s.status !== 'disconnected') ? i : -1)
    .filter((i) => i >= 0);
}

export function nextSeatFrom(state: GameState, from: number): number | null {
  const eligible = state.seats
    .map((s, i) => (s && (s.status === 'active')) ? i : -1) // 'active' means can still act this round
    .filter((i) => i >= 0);
  if (eligible.length === 0) return null;
  for (let step = 1; step <= state.seats.length; step++) {
    const candidate = (from + step) % state.seats.length;
    if (eligible.includes(candidate)) return candidate;
  }
  return null;
}

export function seatOrDie(state: GameState, idx: number): Seat {
  const s = state.seats[idx];
  if (!s) throw new Error(`No seat at index ${idx}`);
  return s;
}
```

**Step 3: Implement `engine/handSetup.ts`**

```ts
import type { GameState, Intent, ReduceResult, GameEvent } from './types';
import { activeSeatIndices } from './rotation';

export function applyStartHand(
  state: GameState,
  _intent: Extract<Intent, { kind: 'START_HAND' }>,
): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Can only start from lobby' } };
  }
  const seated = state.seats.map((s, i) => (s ? i : -1)).filter((i) => i >= 0);
  if (seated.length < 2) {
    return { ok: false, error: { code: 'NOT_ENOUGH_PLAYERS', message: 'Need ≥2 players to start' } };
  }

  const handNumber = state.handNumber + 1;

  // Find SB/BB/acting-first indices.
  const { dealerSeat, smallBlindSeat, bigBlindSeat, firstToAct } = _computePositions(state, seated);

  // Reset seat state for the new hand.
  let seats = state.seats.map((s) => {
    if (!s) return null;
    return {
      ...s,
      currentBet: 0,
      hasActedThisRound: false,
      // Move disconnected → sittingOut for this hand; active remains active.
      status: s.status === 'disconnected' ? 'sittingOut' as const : (s.status === 'sittingOut' ? 'sittingOut' as const : 'active' as const),
    };
  });

  const events: GameEvent[] = [{ kind: 'HAND_STARTED', handNumber }];

  // Post antes.
  if (state.config.ante > 0) {
    for (const idx of seated) {
      const seat = seats[idx]!;
      if (seat.status !== 'active') continue;
      const ante = Math.min(seat.stack, state.config.ante);
      seats[idx] = { ...seat, stack: seat.stack - ante };
      // Antes go straight to pot (no currentBet accrual).
      state = { ...state, pot: { ...state.pot, main: state.pot.main + ante } };
      events.push({ kind: 'BET_POSTED', seatIndex: idx, amount: ante, reason: 'ante' });
    }
  }

  // Post small blind.
  const sbSeat = seats[smallBlindSeat]!;
  const sbAmount = Math.min(sbSeat.stack, state.config.blinds.sb);
  seats[smallBlindSeat] = { ...sbSeat, stack: sbSeat.stack - sbAmount, currentBet: sbAmount };
  events.push({ kind: 'BET_POSTED', seatIndex: smallBlindSeat, amount: sbAmount, reason: 'blind_small' });

  // Post big blind.
  const bbSeat = seats[bigBlindSeat]!;
  const bbAmount = Math.min(bbSeat.stack, state.config.blinds.bb);
  seats[bigBlindSeat] = { ...bbSeat, stack: bbSeat.stack - bbAmount, currentBet: bbAmount };
  events.push({ kind: 'BET_POSTED', seatIndex: bigBlindSeat, amount: bbAmount, reason: 'blind_big' });

  const potFromBlinds = sbAmount + bbAmount;

  // Snapshot for undo.
  const previousState = { ...state, seats: state.seats, board: { ...state.board } };

  return {
    ok: true,
    state: {
      ...state,
      phase: 'preflop',
      handNumber,
      dealerSeat,
      smallBlindSeat,
      bigBlindSeat,
      actingSeat: firstToAct,
      seats,
      pot: { main: state.pot.main + potFromBlinds, sidePots: [] },
      currentBet: bbAmount,
      minRaise: state.config.blinds.bb,
      lastAggressorSeat: null,
      board: {},
      previousState,
    },
    events,
  };
}

function _computePositions(
  state: GameState,
  seated: number[],
): { dealerSeat: number; smallBlindSeat: number; bigBlindSeat: number; firstToAct: number } {
  const n = seated.length;
  const sortedFromDealer = _rotateSeatedFromDealer(seated, state.dealerSeat);
  const dealerSeat = sortedFromDealer[0]!;

  if (n === 2) {
    // Heads-up: dealer is SB, other is BB. Dealer acts first preflop.
    return {
      dealerSeat,
      smallBlindSeat: dealerSeat,
      bigBlindSeat: sortedFromDealer[1]!,
      firstToAct: dealerSeat,
    };
  }

  const smallBlindSeat = sortedFromDealer[1]!;
  const bigBlindSeat = sortedFromDealer[2]!;
  const firstToAct = sortedFromDealer[3 % n]!;
  return { dealerSeat, smallBlindSeat, bigBlindSeat, firstToAct };
}

function _rotateSeatedFromDealer(seated: number[], dealerSeatInput: number): number[] {
  // Return the seated indices ordered starting from whoever is the next dealer
  // ≥ dealerSeatInput (wrapping). If dealerSeatInput itself is seated, start there.
  const sorted = [...seated].sort((a, b) => a - b);
  let startIdx = sorted.findIndex((i) => i >= dealerSeatInput);
  if (startIdx < 0) startIdx = 0;
  return [...sorted.slice(startIdx), ...sorted.slice(0, startIdx)];
}
```

**Step 4: Export + run tests**

Add to `engine/index.ts`:

```ts
export * from './handSetup';
export * from './rotation';
```

Run `npm test -- engine/__tests__/handSetup.test.ts`. Expected: all green.

**Step 5: Commit**

```bash
git add engine/rotation.ts engine/handSetup.ts engine/__tests__/handSetup.test.ts engine/index.ts
git commit -m "feat(pocketpoker): engine hand setup (blinds, dealer rotation, antes)"
```

---

### Task 9: Engine — betting actions (check, call, fold, raise, all-in)

**Files:**
- Create: `engine/betting.ts`
- Create: `engine/__tests__/betting.test.ts`
- Modify: `engine/index.ts`

**Step 1: Write failing tests `engine/__tests__/betting.test.ts`**

Start with a helper that creates a started 3-player hand, then exercise each action:

```ts
import {
  createInitialState, applyJoin, applySitDown, applyStartHand,
  applyCheck, applyCall, applyFold, applyRaise, applyAllIn,
} from '..';

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

function setup(n = 3) {
  let s = createInitialState({ gameId: 'g', config: cfg });
  for (let i = 0; i < n; i++) {
    const j = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' });
    s = j.ok ? j.state : s;
    const k = applySitDown(s, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i });
    s = k.ok ? k.state : s;
  }
  const started = applyStartHand(s, { kind: 'START_HAND' });
  if (!started.ok) throw new Error();
  return started.state;
}

describe('applyFold', () => {
  it('marks player folded and advances acting seat', () => {
    const s = setup(3); // actingSeat = 0 (UTG is seat 0 wrapping around to dealer at 0 in 3p? actually dealer=0, SB=1, BB=2, UTG=0)
    // Adjust expectation: in 3p, dealer=0, SB=1, BB=2. Preflop first to act = (BB+1) mod seated = 0.
    expect(s.actingSeat).toBe(0);
    const r = applyFold(s, { kind: 'FOLD', playerId: 'p0' });
    if (!r.ok) throw new Error();
    expect(r.state.seats[0]!.status).toBe('folded');
    expect(r.state.actingSeat).toBe(1);
  });

  it('rejects fold by non-acting player', () => {
    const s = setup(3);
    const r = applyFold(s, { kind: 'FOLD', playerId: 'p1' });
    expect(r.ok).toBe(false);
  });
});

describe('applyCall', () => {
  it('matches currentBet, subtracts delta from stack', () => {
    const s = setup(3);
    const r = applyCall(s, { kind: 'CALL', playerId: 'p0' });
    if (!r.ok) throw new Error();
    expect(r.state.seats[0]!.currentBet).toBe(10);
    expect(r.state.seats[0]!.stack).toBe(990);
    expect(r.state.actingSeat).toBe(1);
  });
});

describe('applyCheck', () => {
  it('rejects when currentBet > player.currentBet', () => {
    const s = setup(3);
    const r = applyCheck(s, { kind: 'CHECK', playerId: 'p0' });
    expect(r.ok).toBe(false);
  });

  it('allows BB check when preflop has no raise', () => {
    let s = setup(3);
    const callUTG = applyCall(s, { kind: 'CALL', playerId: 'p0' }); s = callUTG.ok ? callUTG.state : s;
    const callSB = applyCall(s, { kind: 'CALL', playerId: 'p1' }); s = callSB.ok ? callSB.state : s;
    expect(s.actingSeat).toBe(2); // BB
    const chk = applyCheck(s, { kind: 'CHECK', playerId: 'p2' });
    expect(chk.ok).toBe(true);
  });
});

describe('applyRaise', () => {
  it('raises currentBet to the given amount and updates minRaise', () => {
    const s = setup(3);
    const r = applyRaise(s, { kind: 'RAISE', playerId: 'p0', amount: 30 }); // raise-to 30 from currentBet 10
    if (!r.ok) throw new Error();
    expect(r.state.currentBet).toBe(30);
    expect(r.state.seats[0]!.currentBet).toBe(30);
    expect(r.state.seats[0]!.stack).toBe(970);
    expect(r.state.minRaise).toBe(20); // raise size 20 becomes new minRaise
    expect(r.state.lastAggressorSeat).toBe(0);
  });

  it('rejects raise below minRaise', () => {
    const s = setup(3);
    const r = applyRaise(s, { kind: 'RAISE', playerId: 'p0', amount: 12 });
    expect(r.ok).toBe(false);
  });

  it('accepts short all-in below minRaise without reopening action', () => {
    // Build a scenario where player 0 only has 15 chips and big blind is 10.
    let s = setup(3);
    s = { ...s, seats: s.seats.map((seat, i) => i === 0 ? { ...seat!, stack: 5, currentBet: 0 } : seat) };
    // Now currentBet is 10, player has stack 5, cannot reach 10 => all-in of 5.
    const r = applyAllIn(s, { kind: 'ALL_IN', playerId: 'p0' });
    if (!r.ok) throw new Error();
    expect(r.state.seats[0]!.status).toBe('allIn');
    expect(r.state.seats[0]!.currentBet).toBe(5);
    expect(r.state.currentBet).toBe(10); // unchanged
  });
});

describe('applyAllIn', () => {
  it('pushes full stack forward and marks seat allIn', () => {
    const s = setup(3);
    const r = applyAllIn(s, { kind: 'ALL_IN', playerId: 'p0' });
    if (!r.ok) throw new Error();
    expect(r.state.seats[0]!.status).toBe('allIn');
    expect(r.state.seats[0]!.stack).toBe(0);
    expect(r.state.seats[0]!.currentBet).toBe(1000);
  });
});
```

(UTG/first-to-act reasoning note: with 3 seated, dealer=0, SB=1, BB=2, first-to-act preflop = (BB+1) mod n — `sortedFromDealer[3 % 3]` = `sortedFromDealer[0]` = 0. Confirm that in the test.)

Run: fails.

**Step 2: Implement `engine/betting.ts`**

```ts
import type { GameState, Intent, ReduceResult, Seat, GameEvent } from './types';
import { nextSeatFrom, seatOrDie } from './rotation';

function _requireActing(state: GameState, playerId: string): { ok: true; seat: Seat } | { ok: false; error: { code: string; message: string } } {
  if (state.actingSeat === null) return { ok: false, error: { code: 'NO_ACTING_SEAT', message: 'No player is acting' } };
  const seat = state.seats[state.actingSeat];
  if (!seat) return { ok: false, error: { code: 'INVALID_STATE', message: 'Acting seat is empty' } };
  if (seat.playerId !== playerId) return { ok: false, error: { code: 'NOT_YOUR_TURN', message: 'It is not your turn' } };
  return { ok: true, seat };
}

function _afterAction(state: GameState, updatedSeats: (Seat | null)[], actorIdx: number): GameState {
  // Mark actor as acted.
  const seat = updatedSeats[actorIdx];
  if (seat && seat.status === 'active') {
    updatedSeats[actorIdx] = { ...seat, hasActedThisRound: true };
  }
  const next = nextSeatFrom({ ...state, seats: updatedSeats }, actorIdx);
  return { ...state, seats: updatedSeats, actingSeat: next };
}

export function applyFold(state: GameState, intent: Extract<Intent, { kind: 'FOLD' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  seats[idx] = { ...r.seat, status: 'folded' };
  const newState = _afterAction(state, seats, idx);
  return {
    ok: true,
    state: newState,
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, kind: 'FOLD' as const } as unknown as GameEvent],
  };
}

export function applyCheck(state: GameState, intent: Extract<Intent, { kind: 'CHECK' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const seat = r.seat;
  if (state.currentBet > seat.currentBet) {
    return { ok: false, error: { code: 'CANNOT_CHECK', message: `Facing a bet of ${state.currentBet}` } };
  }
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  const newState = _afterAction(state, seats, idx);
  return {
    ok: true,
    state: newState,
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, kind: 'CHECK' as const } as unknown as GameEvent],
  };
}

export function applyCall(state: GameState, intent: Extract<Intent, { kind: 'CALL' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const seat = r.seat;
  const toCall = state.currentBet - seat.currentBet;
  if (toCall <= 0) {
    return { ok: false, error: { code: 'NOTHING_TO_CALL', message: 'No outstanding bet' } };
  }
  const actualDelta = Math.min(toCall, seat.stack);
  const newSeat: Seat = {
    ...seat,
    stack: seat.stack - actualDelta,
    currentBet: seat.currentBet + actualDelta,
    status: seat.stack - actualDelta === 0 ? 'allIn' : seat.status,
  };
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  seats[idx] = newSeat;
  const newState = _afterAction(state, seats, idx);
  return {
    ok: true,
    state: newState,
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, kind: 'CALL' as const, amount: actualDelta } as unknown as GameEvent],
  };
}

export function applyRaise(state: GameState, intent: Extract<Intent, { kind: 'RAISE' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const seat = r.seat;
  const raiseTo = intent.amount;
  const delta = raiseTo - seat.currentBet;
  if (delta <= 0) return { ok: false, error: { code: 'INVALID_RAISE', message: 'Amount must exceed current bet' } };
  if (delta > seat.stack) return { ok: false, error: { code: 'INSUFFICIENT_STACK', message: 'Not enough chips' } };
  const raiseSize = raiseTo - state.currentBet;
  if (raiseSize < state.minRaise && seat.stack > delta) {
    return { ok: false, error: { code: 'BELOW_MIN_RAISE', message: `Min raise is ${state.minRaise}` } };
  }
  const allIn = seat.stack - delta === 0;
  const newSeat: Seat = {
    ...seat,
    stack: seat.stack - delta,
    currentBet: raiseTo,
    status: allIn ? 'allIn' : seat.status,
  };
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  seats[idx] = newSeat;

  // Reopen action: every other still-active player must act again.
  for (let i = 0; i < seats.length; i++) {
    if (i === idx) continue;
    const s = seats[i];
    if (s && s.status === 'active') {
      seats[i] = { ...s, hasActedThisRound: false };
    }
  }

  const next = nextSeatFrom({ ...state, seats }, idx);
  return {
    ok: true,
    state: {
      ...state,
      seats,
      currentBet: raiseTo,
      minRaise: Math.max(state.minRaise, raiseSize),
      lastAggressorSeat: idx,
      actingSeat: next,
    },
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, kind: 'RAISE' as const, amount: raiseTo } as unknown as GameEvent],
  };
}

export function applyAllIn(state: GameState, intent: Extract<Intent, { kind: 'ALL_IN' }>): ReduceResult {
  const r = _requireActing(state, intent.playerId);
  if (!r.ok) return r;
  const seat = r.seat;
  if (seat.stack <= 0) return { ok: false, error: { code: 'NO_STACK', message: 'No chips to bet' } };

  const newTotal = seat.currentBet + seat.stack;

  // Short all-in vs. full raise:
  const raiseSize = newTotal - state.currentBet;
  const isFullRaise = raiseSize >= state.minRaise;

  const newSeat: Seat = {
    ...seat,
    stack: 0,
    currentBet: newTotal,
    status: 'allIn',
  };
  const idx = state.actingSeat!;
  const seats = [...state.seats];
  seats[idx] = newSeat;

  let newState: GameState = { ...state, seats };
  if (newTotal > state.currentBet) {
    newState = {
      ...newState,
      currentBet: newTotal,
      minRaise: isFullRaise ? Math.max(state.minRaise, raiseSize) : state.minRaise,
      lastAggressorSeat: isFullRaise ? idx : state.lastAggressorSeat,
    };
    if (isFullRaise) {
      // Reopen action.
      for (let i = 0; i < seats.length; i++) {
        if (i === idx) continue;
        const s = seats[i];
        if (s && s.status === 'active') seats[i] = { ...s, hasActedThisRound: false };
      }
    }
  }

  const next = nextSeatFrom(newState, idx);
  return {
    ok: true,
    state: { ...newState, actingSeat: next },
    events: [{ kind: 'ACTION_TAKEN', seatIndex: idx, kind: 'ALL_IN' as const, amount: newTotal } as unknown as GameEvent],
  };
}
```

**Step 3: Export + run tests**

Append to `engine/index.ts`:

```ts
export * from './betting';
```

Run `npm test -- engine/__tests__/betting.test.ts`. Expected: all green. Fix any type errors in event casts by tightening types in a small follow-up commit.

**Step 4: Commit**

```bash
git add engine/betting.ts engine/__tests__/betting.test.ts engine/index.ts
git commit -m "feat(pocketpoker): engine betting actions (check/call/fold/raise/all-in)"
```

---

### Task 10: Engine — round closing + phase advance + pot collection

**Files:**
- Create: `engine/phases.ts`
- Create: `engine/__tests__/phases.test.ts`
- Modify: `engine/index.ts`

**Step 1: Failing tests `engine/__tests__/phases.test.ts`**

```ts
import {
  createInitialState, applyJoin, applySitDown, applyStartHand,
  applyCall, applyCheck, applyFold, applyRaise,
  isBettingRoundComplete, advancePhaseIfReady,
} from '..';

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

function setup(n = 3) {
  let s = createInitialState({ gameId: 'g', config: cfg });
  for (let i = 0; i < n; i++) {
    const j = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' });
    s = j.ok ? j.state : s;
    const k = applySitDown(s, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i });
    s = k.ok ? k.state : s;
  }
  const started = applyStartHand(s, { kind: 'START_HAND' });
  if (!started.ok) throw new Error();
  return started.state;
}

describe('isBettingRoundComplete', () => {
  it('returns false when a player has not acted', () => {
    const s = setup(3);
    expect(isBettingRoundComplete(s)).toBe(false);
  });

  it('returns true when all active players have matched currentBet and acted', () => {
    let s = setup(3);
    s = applyCall(s, { kind: 'CALL', playerId: 'p0' }).state!;
    s = applyCall(s, { kind: 'CALL', playerId: 'p1' }).state!;
    s = applyCheck(s, { kind: 'CHECK', playerId: 'p2' }).state!;
    expect(isBettingRoundComplete(s)).toBe(true);
  });
});

describe('advancePhaseIfReady', () => {
  it('preflop → flop when betting closes: collects bets to pot, resets currentBet, sets actingSeat to first active after dealer', () => {
    let s = setup(3);
    s = applyCall(s, { kind: 'CALL', playerId: 'p0' }).state!;
    s = applyCall(s, { kind: 'CALL', playerId: 'p1' }).state!;
    s = applyCheck(s, { kind: 'CHECK', playerId: 'p2' }).state!;
    const r = advancePhaseIfReady(s);
    expect(r.state.phase).toBe('flop');
    expect(r.state.pot.main).toBe(30);
    expect(r.state.currentBet).toBe(0);
    expect(r.state.seats.every(seat => seat?.currentBet === 0 || seat === null)).toBe(true);
    expect(r.state.actingSeat).toBe(1); // SB acts first postflop in 3p
  });

  it('ends hand if only one player remains (all others folded)', () => {
    let s = setup(3);
    s = applyFold(s, { kind: 'FOLD', playerId: 'p0' }).state!;
    s = applyFold(s, { kind: 'FOLD', playerId: 'p1' }).state!;
    const r = advancePhaseIfReady(s);
    // Only p2 remains — pot awarded, phase → hand_setup (or 'lobby' waiting for START_HAND)
    expect(r.state.phase).toBe('lobby');
    expect(r.state.seats[2]!.stack).toBe(1005); // won SB (5) + own BB (10) back + antes? 1000 - 10 BB + 15 pot = 1005
  });
});
```

Run: fails.

**Step 2: Implement `engine/phases.ts`**

```ts
import type { GameState, GameEvent, Phase, Seat } from './types';
import { inHandSeatIndices, nextSeatFrom } from './rotation';

export function isBettingRoundComplete(state: GameState): boolean {
  const active = state.seats.filter((s) => s && s.status === 'active') as Seat[];
  // If ≤1 non-all-in, non-folded player remains, round closes.
  const stillToAct = active.filter((s) => !s.hasActedThisRound || s.currentBet < state.currentBet);
  if (stillToAct.length > 0) return false;
  // All active players have acted AND matched currentBet — round closes.
  return true;
}

export function inHandCount(state: GameState): number {
  return inHandSeatIndices(state).length;
}

export function advancePhaseIfReady(state: GameState): { state: GameState; events: GameEvent[] } {
  const events: GameEvent[] = [];
  if (state.phase === 'lobby' || state.phase === 'ended' || state.phase === 'paused' || state.phase === 'hand_setup') {
    return { state, events };
  }
  // Hand-over shortcut: only one player still in hand.
  if (inHandCount(state) <= 1) {
    return endHandWithLastStanding(state);
  }
  if (!isBettingRoundComplete(state)) {
    return { state, events };
  }
  // Collect bets from all seats into pot.
  const { collected, seats } = _collectBets(state.seats);
  let newState: GameState = {
    ...state,
    seats,
    pot: { ...state.pot, main: state.pot.main + collected },
    currentBet: 0,
    minRaise: state.config.blinds.bb,
    lastAggressorSeat: null,
  };

  const from = state.phase;
  const to: Phase = _nextPhase(from);
  newState = { ...newState, phase: to };
  events.push({ kind: 'PHASE_ADVANCED', from, to });

  if (to === 'showdown') {
    // In physical mode, showdown waits on DECLARE_WINNER intent.
    newState = { ...newState, actingSeat: null };
    return { state: newState, events };
  }

  if (to !== 'showdown') {
    // Post-flop action starts with first active seat left of dealer.
    const firstPostFlop = nextSeatFrom(newState, newState.dealerSeat);
    newState = { ...newState, actingSeat: firstPostFlop };
  }
  return { state: newState, events };
}

function _collectBets(seats: (Seat | null)[]): { collected: number; seats: (Seat | null)[] } {
  let collected = 0;
  const out = seats.map((s) => {
    if (!s) return null;
    collected += s.currentBet;
    return { ...s, currentBet: 0, hasActedThisRound: false };
  });
  return { collected, seats: out };
}

function _nextPhase(p: Phase): Phase {
  switch (p) {
    case 'preflop': return 'flop';
    case 'flop':    return 'turn';
    case 'turn':    return 'river';
    case 'river':   return 'showdown';
    default:        return p;
  }
}

export function endHandWithLastStanding(state: GameState): { state: GameState; events: GameEvent[] } {
  const events: GameEvent[] = [];
  // Collect any remaining currentBets.
  const { collected, seats } = _collectBets(state.seats);
  let totalPot = state.pot.main + collected;
  const inHand = seats.map((s, i) => (s && s.status !== 'folded' && s.status !== 'sittingOut' && s.status !== 'disconnected') ? i : -1).filter((i) => i >= 0);
  if (inHand.length !== 1) {
    // Shouldn't happen — guard.
    return { state, events };
  }
  const winnerIdx = inHand[0]!;
  const winner = seats[winnerIdx]!;
  seats[winnerIdx] = { ...winner, stack: winner.stack + totalPot };
  events.push({ kind: 'POT_AWARDED', winnerSeatIndex: winnerIdx, amount: totalPot });
  events.push({ kind: 'HAND_ENDED', handNumber: state.handNumber });

  const advanced: GameState = {
    ...state,
    seats,
    pot: { main: 0, sidePots: [] },
    currentBet: 0,
    minRaise: state.config.blinds.bb,
    lastAggressorSeat: null,
    phase: 'lobby',
    board: {},
    actingSeat: null,
    dealerSeat: _nextDealer(state, seats),
  };
  return { state: advanced, events };
}

function _nextDealer(state: GameState, seats: (Seat | null)[]): number {
  const seated = seats.map((s, i) => (s ? i : -1)).filter((i) => i >= 0).sort((a, b) => a - b);
  if (seated.length === 0) return 0;
  const idx = seated.findIndex((i) => i > state.dealerSeat);
  return idx === -1 ? seated[0]! : seated[idx]!;
}
```

**Step 3: Export + pass tests**

Append to `engine/index.ts`:

```ts
export * from './phases';
```

Run tests. Fix any edge cases.

**Step 4: Commit**

```bash
git add engine/phases.ts engine/__tests__/phases.test.ts engine/index.ts
git commit -m "feat(pocketpoker): engine phase advance + pot collection + walkover"
```

---

### Task 11: Engine — physical-mode phase control (dealer taps flop/turn/river)

**Files:**
- Create: `engine/physicalAdvance.ts`
- Create: `engine/__tests__/physicalAdvance.test.ts`
- Modify: `engine/index.ts`

**Rationale:** In physical mode the engine does not know the actual cards — the dealer taps a button once the real flop/turn/river is laid out. That intent is the phase advancer. After the dealer advances, betting rounds run as usual.

**Step 1: Failing tests**

```ts
import {
  createInitialState, applyJoin, applySitDown, applyStartHand,
  applyCall, applyCheck, advancePhaseIfReady, applyAdvancePhase,
} from '..';

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

function complete3pPreflop() {
  let s = createInitialState({ gameId: 'g', config: cfg });
  for (let i = 0; i < 3; i++) {
    s = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' }).state!;
    s = applySitDown(s, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i }).state!;
  }
  s = applyStartHand(s, { kind: 'START_HAND' }).state!;
  s = applyCall(s, { kind: 'CALL', playerId: 'p0' }).state!;
  s = applyCall(s, { kind: 'CALL', playerId: 'p1' }).state!;
  s = applyCheck(s, { kind: 'CHECK', playerId: 'p2' }).state!;
  return advancePhaseIfReady(s).state;
}

describe('applyAdvancePhase (physical mode)', () => {
  it('does nothing when phase is already betting-ready (already advanced)', () => {
    // advancePhaseIfReady already moved us into flop; applyAdvancePhase here is a no-op
    // because physical mode uses it to *enter* the next phase. Here we test that
    // calling it between rounds is idempotent / rejected with a clear error.
    const s = complete3pPreflop();
    const r = applyAdvancePhase(s, { kind: 'ADVANCE_PHASE', playerId: 'p0' /* dealer */ });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('PHASE_ALREADY_ACTIVE');
  });
});
```

*Note:* In practice `advancePhaseIfReady` is invoked by the reducer pipeline after every betting action, so `applyAdvancePhase` is mostly redundant in physical mode — except for the case where a phase literally has zero bets (everyone checks through the BB in preflop, everyone checks to the button postflop). In those cases `advancePhaseIfReady` already fires the transition. The intent still exists as an explicit "dealer confirms the flop/turn/river is on the table" hook so the UI can require it before entering the next betting round.

Actually, to keep scope tight for M1, **skip applyAdvancePhase entirely** and let `advancePhaseIfReady` do all the work — it fires automatically when the round closes. UI will show the dealer a "Reveal Flop" prompt, but the tap is a pure UI event that simply unblocks the client UI transition; no engine intent is needed.

**Revise:** drop this Task 11 entirely. Merge its placeholder into Task 12 (winner + hand end), which is needed.

**Decision for plan:** Task 11 is skipped. Re-number is avoided by keeping it as a stub:

- Task 11 (stubbed): No engine work; the UI on the host will simply hold a "dealer, tap when flop is on the table" modal between phases. The modal gating is pure UI concern.

**No commit for Task 11.** Move to Task 12.

---

### Task 12: Engine — declare winner + end hand

**Files:**
- Create: `engine/winner.ts`
- Create: `engine/__tests__/winner.test.ts`
- Modify: `engine/index.ts`

**Step 1: Failing tests**

```ts
import {
  createInitialState, applyJoin, applySitDown, applyStartHand,
  applyCall, applyCheck, advancePhaseIfReady, applyDeclareWinner,
} from '..';

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

function everyoneChecksToShowdown() {
  let s = createInitialState({ gameId: 'g', config: cfg });
  for (let i = 0; i < 3; i++) {
    s = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' }).state!;
    s = applySitDown(s, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i }).state!;
  }
  s = applyStartHand(s, { kind: 'START_HAND' }).state!;
  // Preflop: everyone just calls / BB checks
  s = applyCall(s, { kind: 'CALL', playerId: 'p0' }).state!;
  s = applyCall(s, { kind: 'CALL', playerId: 'p1' }).state!;
  s = applyCheck(s, { kind: 'CHECK', playerId: 'p2' }).state!;
  s = advancePhaseIfReady(s).state;
  for (const phase of ['flop', 'turn', 'river'] as const) {
    s = applyCheck(s, { kind: 'CHECK', playerId: 'p1' }).state!; // SB first postflop
    s = applyCheck(s, { kind: 'CHECK', playerId: 'p2' }).state!;
    s = applyCheck(s, { kind: 'CHECK', playerId: 'p0' }).state!;
    s = advancePhaseIfReady(s).state;
  }
  return s;
}

describe('applyDeclareWinner', () => {
  it('awards pot to declared winner, resets hand, moves dealer button', () => {
    const s = everyoneChecksToShowdown();
    expect(s.phase).toBe('showdown');
    expect(s.pot.main).toBe(30);
    const r = applyDeclareWinner(s, { kind: 'DECLARE_WINNER', playerId: 'p0', winnerSeatIndex: 1 });
    if (!r.ok) throw new Error();
    expect(r.state.phase).toBe('lobby');
    expect(r.state.pot.main).toBe(0);
    expect(r.state.seats[1]!.stack).toBe(1020); // 1000 - 10 bb + 30 won = 1020
    expect(r.state.dealerSeat).toBe(1); // advanced from 0 → 1
    expect(r.state.handNumber).toBe(1); // unchanged until next START_HAND bumps
    expect(r.state.board).toEqual({});
  });

  it('rejects if phase is not showdown', () => {
    let s = createInitialState({ gameId: 'g', config: cfg });
    const r = applyDeclareWinner(s, { kind: 'DECLARE_WINNER', playerId: 'p0', winnerSeatIndex: 0 });
    expect(r.ok).toBe(false);
  });

  it('rejects if winnerSeatIndex is not in hand', () => {
    const s = everyoneChecksToShowdown();
    // Seat 5 is empty
    const r = applyDeclareWinner(s, { kind: 'DECLARE_WINNER', playerId: 'p0', winnerSeatIndex: 5 });
    expect(r.ok).toBe(false);
  });
});
```

**Step 2: Implement `engine/winner.ts`**

```ts
import type { GameState, Intent, ReduceResult } from './types';
import { inHandSeatIndices } from './rotation';

export function applyDeclareWinner(state: GameState, intent: Extract<Intent, { kind: 'DECLARE_WINNER' }>): ReduceResult {
  if (state.phase !== 'showdown') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Winner can only be declared at showdown' } };
  }
  const { winnerSeatIndex } = intent;
  if (!inHandSeatIndices(state).includes(winnerSeatIndex)) {
    return { ok: false, error: { code: 'INVALID_WINNER', message: 'Selected seat is not in this hand' } };
  }
  const seats = state.seats.map((s) => s);
  const winner = seats[winnerSeatIndex]!;
  seats[winnerSeatIndex] = { ...winner, stack: winner.stack + state.pot.main };
  // Reset seat round state.
  for (let i = 0; i < seats.length; i++) {
    const s = seats[i];
    if (!s) continue;
    seats[i] = { ...s, currentBet: 0, hasActedThisRound: false, status: (s.status === 'folded' || s.status === 'allIn') ? 'active' : s.status };
  }
  const nextState: GameState = {
    ...state,
    phase: 'lobby',
    pot: { main: 0, sidePots: [] },
    currentBet: 0,
    minRaise: state.config.blinds.bb,
    lastAggressorSeat: null,
    board: {},
    actingSeat: null,
    seats,
    dealerSeat: _advance(state.dealerSeat, seats),
  };
  return {
    ok: true,
    state: nextState,
    events: [
      { kind: 'POT_AWARDED', winnerSeatIndex, amount: state.pot.main },
      { kind: 'HAND_ENDED', handNumber: state.handNumber },
    ],
  };
}

function _advance(from: number, seats: (GameState['seats'][number])[]): number {
  for (let step = 1; step <= seats.length; step++) {
    const candidate = (from + step) % seats.length;
    if (seats[candidate]) return candidate;
  }
  return from;
}
```

**Step 3: Export + pass tests**

Append to `engine/index.ts`:

```ts
export * from './winner';
```

Run. Fix dealer-rotation arithmetic if the test's `dealerSeat` expectation fails — the exact expected value depends on seat 0 being filled.

**Step 4: Commit**

```bash
git add engine/winner.ts engine/__tests__/winner.test.ts engine/index.ts
git commit -m "feat(pocketpoker): engine declare-winner + hand reset"
```

---

### Task 13: Engine — side pots on all-ins

**Files:**
- Create: `engine/sidePots.ts`
- Create: `engine/__tests__/sidePots.test.ts`
- Modify: `engine/phases.ts` (integrate into `_collectBets`)
- Modify: `engine/winner.ts` (award main pot + side pots)

**Step 1: Failing tests `engine/__tests__/sidePots.test.ts`**

```ts
import { computePotsFromContributions } from '../sidePots';

describe('computePotsFromContributions', () => {
  it('returns a single main pot when everyone contributed equally', () => {
    const pots = computePotsFromContributions([
      { seatIndex: 0, amount: 100, inHand: true },
      { seatIndex: 1, amount: 100, inHand: true },
      { seatIndex: 2, amount: 100, inHand: true },
    ]);
    expect(pots).toEqual([{ amount: 300, eligibleSeats: [0, 1, 2] }]);
  });

  it('creates side pot when one player is all-in short', () => {
    // p0 all-in for 40, p1 and p2 bet 100.
    const pots = computePotsFromContributions([
      { seatIndex: 0, amount: 40, inHand: true },
      { seatIndex: 1, amount: 100, inHand: true },
      { seatIndex: 2, amount: 100, inHand: true },
    ]);
    expect(pots).toEqual([
      { amount: 120, eligibleSeats: [0, 1, 2] }, // 40 * 3
      { amount: 120, eligibleSeats: [1, 2] },    // 60 * 2
    ]);
  });

  it('handles two short all-ins at different levels', () => {
    const pots = computePotsFromContributions([
      { seatIndex: 0, amount: 20, inHand: true },
      { seatIndex: 1, amount: 50, inHand: true },
      { seatIndex: 2, amount: 100, inHand: true },
      { seatIndex: 3, amount: 100, inHand: true },
    ]);
    expect(pots).toEqual([
      { amount: 80, eligibleSeats: [0, 1, 2, 3] },  // 20 * 4
      { amount: 90, eligibleSeats: [1, 2, 3] },     // 30 * 3
      { amount: 100, eligibleSeats: [2, 3] },       // 50 * 2
    ]);
  });

  it('folded player forfeits their contribution but stays in pot math', () => {
    // p0 folds after putting 100; p1 and p2 all-in for 100.
    const pots = computePotsFromContributions([
      { seatIndex: 0, amount: 100, inHand: false },
      { seatIndex: 1, amount: 100, inHand: true },
      { seatIndex: 2, amount: 100, inHand: true },
    ]);
    expect(pots).toEqual([{ amount: 300, eligibleSeats: [1, 2] }]);
  });
});
```

Run: fails.

**Step 2: Implement `engine/sidePots.ts`**

```ts
import type { SidePot } from './types';

type Contribution = { seatIndex: number; amount: number; inHand: boolean };

export function computePotsFromContributions(contributions: Contribution[]): SidePot[] {
  const sorted = [...contributions].filter((c) => c.amount > 0).sort((a, b) => a.amount - b.amount);
  if (sorted.length === 0) return [];
  const pots: SidePot[] = [];
  let prevLevel = 0;
  let remaining = [...sorted];

  while (remaining.length > 0) {
    const level = remaining[0]!.amount;
    const layer = level - prevLevel;
    if (layer > 0) {
      const potAmount = layer * remaining.length;
      const eligible = remaining.filter((c) => c.inHand).map((c) => c.seatIndex).sort((a, b) => a - b);
      if (eligible.length > 0) {
        pots.push({ amount: potAmount, eligibleSeats: eligible });
      } else {
        // Dead pot — merge into previous pot if any, else drop (in poker, dead money is rare and usually goes to last remaining pot).
        if (pots.length > 0) pots[pots.length - 1]!.amount += potAmount;
      }
    }
    prevLevel = level;
    remaining = remaining.filter((c) => c.amount > level);
  }
  // Merge dead pots that share the same eligible set.
  return _mergeAdjacentSamePot(pots);
}

function _mergeAdjacentSamePot(pots: SidePot[]): SidePot[] {
  if (pots.length < 2) return pots;
  const out: SidePot[] = [];
  for (const p of pots) {
    const last = out[out.length - 1];
    if (last && _sameEligible(last.eligibleSeats, p.eligibleSeats)) {
      last.amount += p.amount;
    } else {
      out.push({ ...p });
    }
  }
  return out;
}

function _sameEligible(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
```

**Step 3: Wire into phase advance**

Modify `engine/phases.ts` `_collectBets` to *also* return a list of `{seatIndex, amount, inHand}` contributions for the round, and extend `advancePhaseIfReady` to:

- When collecting at any phase, accumulate contributions into `state.pot.sidePots` using `computePotsFromContributions` on cumulative round-by-round contributions.
- For M1 simplicity, recompute side pots on the final round (river close) rather than per-round. Store cumulative contributions on the hand in a new transient `state._contributions` field (prefixed-underscored to indicate internal).

Simpler alternative (ship this): only compute side pots at showdown, when awarding the pot. Collect each seat's total "chips put into this hand" in `seat.contribThisHand` (new field on Seat) — bumped each time currentBet moves to pot.

**Modify `Seat` type:** add `contribThisHand: number`.

- Reset at hand start.
- Increment by `currentBet` amount when `_collectBets` rolls it into the pot.

Then in the winner-awarding path, compute side pots via `computePotsFromContributions` from the `contribThisHand` values and distribute.

**Step 4: Modify winner.ts to distribute side pots**

Replace the single-winner award in `applyDeclareWinner` with: for each pot starting at the highest-level side pot, if `winnerSeatIndex` is eligible, award that pot. If not, award to the highest still-in-hand seat... but wait, in physical mode the dealer names one winner. If that winner isn't eligible for a side pot (because they weren't in for enough chips), the side pot goes to the next eligible seat. For M1 physical mode, **require the dealer to declare a winner for each pot separately** when all-ins create side pots.

Simpler for M1: if the hand reaches showdown with any all-ins, enter a special "multi-pot declaration" state where the dealer names a winner for pot 0 (main), pot 1, pot 2 in sequence. This is rare in home games but must be handled correctly when it occurs.

Sketch the intent + state:

- Extend state: `pendingPots?: SidePot[]` populated at showdown.
- `applyDeclareWinner` in multi-pot: awards `pendingPots[0]` to `winnerSeatIndex` (must be in `eligibleSeats`), then shifts. When `pendingPots` is empty, reset hand.
- `applyDeclareWinner` in single-pot case (no all-ins this hand): works as Task 12 already did.

**Step 5: Update tests**

Add `sidePots.test.ts` integration test: 3 players, one all-in for short, showdown, dealer declares winners for each pot.

**Step 6: Run + commit**

```bash
npm test -- engine/__tests__/sidePots.test.ts engine/__tests__/winner.test.ts
git add engine/sidePots.ts engine/phases.ts engine/winner.ts engine/types.ts engine/__tests__/sidePots.test.ts engine/index.ts
git commit -m "feat(pocketpoker): engine side pots + multi-pot winner declaration"
```

---

### Task 14: Engine — pause / resume / undo last hand

**Files:**
- Create: `engine/control.ts`
- Create: `engine/__tests__/control.test.ts`
- Modify: `engine/index.ts`

**Step 1: Failing tests — pause**

```ts
import { createInitialState, applyJoin, applySitDown, applyStartHand, applyPause, applyResume, applyUndoLastHand, applyDeclareWinner, advancePhaseIfReady, applyCheck, applyCall } from '..';

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

function setup(n = 3) {
  let s = createInitialState({ gameId: 'g', config: cfg });
  for (let i = 0; i < n; i++) {
    s = applyJoin(s, { kind: 'JOIN', playerId: `p${i}`, displayName: `P${i}`, avatarId: 'a', color: '#fff' }).state!;
    s = applySitDown(s, { kind: 'SIT_DOWN', playerId: `p${i}`, seatIndex: i }).state!;
  }
  return applyStartHand(s, { kind: 'START_HAND' }).state!;
}

describe('applyPause/applyResume', () => {
  it('pauses and stashes previous phase', () => {
    const s = setup();
    const p = applyPause(s, { kind: 'PAUSE', playerId: 'p0', reason: 'disconnect', affectedPlayerIds: ['p1'] });
    expect(p.ok).toBe(true);
    if (p.ok) {
      expect(p.state.phase).toBe('paused');
      expect(p.state.pausedReason).toBeDefined();
    }
  });

  it('resume returns to prior phase', () => {
    const s = setup();
    const p = applyPause(s, { kind: 'PAUSE', playerId: 'p0', reason: 'manual' }).state!;
    const r = applyResume(p, { kind: 'RESUME', playerId: 'p0' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.state.phase).toBe('preflop');
  });
});

describe('applyUndoLastHand (physical mode)', () => {
  it('restores state from previousState snapshot if present and hand has not started', () => {
    // Play a full hand to completion.
    let s = setup();
    s = applyCall(s, { kind: 'CALL', playerId: 'p0' }).state!;
    s = applyCall(s, { kind: 'CALL', playerId: 'p1' }).state!;
    s = applyCheck(s, { kind: 'CHECK', playerId: 'p2' }).state!;
    s = advancePhaseIfReady(s).state;
    for (const _ of [0, 1, 2]) {
      s = applyCheck(s, { kind: 'CHECK', playerId: 'p1' }).state!;
      s = applyCheck(s, { kind: 'CHECK', playerId: 'p2' }).state!;
      s = applyCheck(s, { kind: 'CHECK', playerId: 'p0' }).state!;
      s = advancePhaseIfReady(s).state;
    }
    s = applyDeclareWinner(s, { kind: 'DECLARE_WINNER', playerId: 'p0', winnerSeatIndex: 1 }).state!;
    expect(s.phase).toBe('lobby');

    const u = applyUndoLastHand(s, { kind: 'UNDO_LAST_HAND', playerId: 'p0' });
    expect(u.ok).toBe(true);
    if (u.ok) {
      // After undo, seats are restored to pre-hand stacks.
      expect(u.state.seats[1]!.stack).toBe(1000);
    }
  });

  it('rejects undo if a new hand has already started', () => {
    const s = setup();
    const u = applyUndoLastHand(s, { kind: 'UNDO_LAST_HAND', playerId: 'p0' });
    expect(u.ok).toBe(false);
  });
});
```

**Step 2: Implement `engine/control.ts`**

```ts
import type { GameState, Intent, ReduceResult } from './types';

export function applyPause(state: GameState, intent: Extract<Intent, { kind: 'PAUSE' }>): ReduceResult {
  if (state.phase === 'paused' || state.phase === 'ended') {
    return { ok: true, state, events: [] };
  }
  return {
    ok: true,
    state: {
      ...state,
      phase: 'paused',
      pausedReason: { type: intent.reason, playerIds: intent.affectedPlayerIds ?? [] },
      _prePausedPhase: state.phase, // stash for resume
    } as GameState & { _prePausedPhase?: GameState['phase'] },
    events: [{ kind: 'PAUSED', reason: intent.reason }],
  };
}

export function applyResume(state: GameState, _intent: Extract<Intent, { kind: 'RESUME' }>): ReduceResult {
  if (state.phase !== 'paused') {
    return { ok: false, error: { code: 'NOT_PAUSED', message: 'Game is not paused' } };
  }
  const prev = (state as any)._prePausedPhase as GameState['phase'] | undefined;
  const restored: GameState = {
    ...state,
    phase: prev ?? 'lobby',
    pausedReason: undefined,
  };
  delete (restored as any)._prePausedPhase;
  return { ok: true, state: restored, events: [{ kind: 'RESUMED' }] };
}

export function applyUndoLastHand(state: GameState, _intent: Extract<Intent, { kind: 'UNDO_LAST_HAND' }>): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'HAND_IN_PROGRESS', message: 'Cannot undo during an active hand' } };
  }
  if (!state.previousState) {
    return { ok: false, error: { code: 'NOTHING_TO_UNDO', message: 'No previous hand to undo' } };
  }
  return { ok: true, state: { ...state.previousState, previousState: undefined }, events: [] };
}
```

**Step 3: Export + run + commit**

Append to `engine/index.ts`:

```ts
export * from './control';
```

Run tests. Fix any `_prePausedPhase` handling (adjust types to make it a first-class optional field on `GameState` instead of the `any` cast).

```bash
git add engine/control.ts engine/types.ts engine/__tests__/control.test.ts engine/index.ts
git commit -m "feat(pocketpoker): engine pause/resume/undo"
```

---

### Task 15: Engine — top-level reducer + intent dispatcher

**Files:**
- Create: `engine/reduce.ts`
- Create: `engine/__tests__/reduce.test.ts`
- Modify: `engine/index.ts`

**Step 1: Failing test**

```ts
import { createInitialState, reduce } from '..';

const cfg = { blinds: { sb: 5, bb: 10 }, ante: 0, startingStack: 1000, maxPlayers: 8, mode: 'physical' as const };

describe('reduce', () => {
  it('dispatches JOIN to applyJoin', () => {
    const s = createInitialState({ gameId: 'g', config: cfg });
    const r = reduce(s, { kind: 'JOIN', playerId: 'p1', displayName: 'A', avatarId: 'a', color: '#fff' });
    expect(r.ok).toBe(true);
  });

  it('returns error for unknown intent kind', () => {
    const s = createInitialState({ gameId: 'g', config: cfg });
    // @ts-expect-error intentionally invalid
    const r = reduce(s, { kind: 'NOPE' });
    expect(r.ok).toBe(false);
  });

  it('runs advancePhaseIfReady after mutating actions', () => {
    // A 2-player hand where everyone checks to showdown.
    let s = createInitialState({ gameId: 'g', config: cfg });
    s = reduce(s, { kind: 'JOIN', playerId: 'p0', displayName: 'A', avatarId: 'a', color: '#fff' }).state!;
    s = reduce(s, { kind: 'SIT_DOWN', playerId: 'p0', seatIndex: 0 }).state!;
    s = reduce(s, { kind: 'JOIN', playerId: 'p1', displayName: 'B', avatarId: 'a', color: '#fff' }).state!;
    s = reduce(s, { kind: 'SIT_DOWN', playerId: 'p1', seatIndex: 1 }).state!;
    s = reduce(s, { kind: 'START_HAND' }).state!;
    expect(s.phase).toBe('preflop');
    // Heads-up: p0 is SB+dealer, p1 is BB. p0 acts first.
    s = reduce(s, { kind: 'CALL', playerId: 'p0' }).state!;
    s = reduce(s, { kind: 'CHECK', playerId: 'p1' }).state!;
    expect(s.phase).toBe('flop'); // auto-advanced
  });
});
```

**Step 2: Implement `engine/reduce.ts`**

```ts
import type { GameState, Intent, ReduceResult } from './types';
import { applyJoin, applySitDown, applyLeave } from './seats';
import { applyStartHand } from './handSetup';
import { applyCheck, applyCall, applyFold, applyRaise, applyAllIn } from './betting';
import { applyDeclareWinner } from './winner';
import { applyPause, applyResume, applyUndoLastHand } from './control';
import { advancePhaseIfReady } from './phases';

export function reduce(state: GameState, intent: Intent): ReduceResult {
  const result = _dispatch(state, intent);
  if (!result.ok) return result;
  const advanced = advancePhaseIfReady(result.state);
  return { ok: true, state: advanced.state, events: [...result.events, ...advanced.events] };
}

function _dispatch(state: GameState, intent: Intent): ReduceResult {
  switch (intent.kind) {
    case 'JOIN':            return applyJoin(state, intent);
    case 'SIT_DOWN':        return applySitDown(state, intent);
    case 'LEAVE':           return applyLeave(state, intent);
    case 'READY':           return { ok: true, state, events: [] };
    case 'START_HAND':      return applyStartHand(state, intent);
    case 'CHECK':           return applyCheck(state, intent);
    case 'CALL':            return applyCall(state, intent);
    case 'FOLD':            return applyFold(state, intent);
    case 'RAISE':           return applyRaise(state, intent);
    case 'ALL_IN':          return applyAllIn(state, intent);
    case 'DECLARE_WINNER':  return applyDeclareWinner(state, intent);
    case 'ADVANCE_PHASE':   return { ok: false, error: { code: 'UNUSED', message: 'ADVANCE_PHASE not used in M1' } };
    case 'UNDO_LAST_HAND':  return applyUndoLastHand(state, intent);
    case 'PAUSE':           return applyPause(state, intent);
    case 'RESUME':          return applyResume(state, intent);
    case 'KICK':            return { ok: false, error: { code: 'NOT_IMPLEMENTED', message: 'KICK in M2' } };
    case 'ADJUST_STACK':    return applyAdjustStack(state, intent);
    case 'UPDATE_BLINDS':   return applyUpdateBlinds(state, intent);
    default: {
      const _exhaustive: never = intent;
      return { ok: false, error: { code: 'UNKNOWN_INTENT', message: 'Unknown intent' } };
    }
  }
}

function applyAdjustStack(state: GameState, intent: Extract<Intent, { kind: 'ADJUST_STACK' }>): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Adjust only in lobby' } };
  }
  const seat = state.seats[intent.targetSeatIndex];
  if (!seat) return { ok: false, error: { code: 'EMPTY_SEAT', message: 'Seat is empty' } };
  const newStack = seat.stack + intent.delta;
  if (newStack < 0) return { ok: false, error: { code: 'NEGATIVE_STACK', message: 'Stack cannot go below 0' } };
  const seats = [...state.seats];
  seats[intent.targetSeatIndex] = { ...seat, stack: newStack };
  return { ok: true, state: { ...state, seats }, events: [] };
}

function applyUpdateBlinds(state: GameState, intent: Extract<Intent, { kind: 'UPDATE_BLINDS' }>): ReduceResult {
  if (state.phase !== 'lobby') {
    return { ok: false, error: { code: 'WRONG_PHASE', message: 'Change blinds only in lobby' } };
  }
  if (intent.sb <= 0 || intent.bb <= intent.sb) {
    return { ok: false, error: { code: 'INVALID_BLINDS', message: 'bb must exceed sb; both positive' } };
  }
  return {
    ok: true,
    state: { ...state, config: { ...state.config, blinds: { sb: intent.sb, bb: intent.bb }, ante: intent.ante } },
    events: [],
  };
}
```

**Step 3: Export `reduce` from barrel**

Append to `engine/index.ts`:

```ts
export * from './reduce';
```

**Step 4: Run full engine suite**

```bash
npm test -- engine/
```

Expected: all tests across init/seats/handSetup/betting/phases/sidePots/winner/control/reduce pass. Coverage should be ≥90% for engine/.

**Step 5: Commit**

```bash
git add engine/reduce.ts engine/__tests__/reduce.test.ts engine/index.ts
git commit -m "feat(pocketpoker): engine top-level reduce() dispatcher"
```

---

## Phase 2 — Network

Networking lives entirely off the UI thread. Two surfaces:

- `net/host/` — mDNS advertiser + TCP/WS server + patch broadcaster.
- `net/client/` — mDNS browser + WS client + patch applier.

### Task 16: Network message envelope + types

**Files:**
- Create: `net/types.ts`
- Create: `net/__tests__/envelope.test.ts`

**Step 1: Types**

```ts
// net/types.ts
import type { GameState, Intent, GameEvent } from '@/engine';
import type { Operation } from 'fast-json-patch';

export const PROTOCOL_VERSION = 1;

export type Envelope<P = unknown> = {
  v: number;
  type: string;
  seq: number;
  payload: P;
};

// Client → Host
export type ClientMessage =
  | Envelope<{ playerName: string; avatarId: string; color: string; deviceId: string; pin?: string }> & { type: 'HELLO' }
  | Envelope<Intent> & { type: 'INTENT' }
  | Envelope<{}> & { type: 'REQUEST_SNAPSHOT' }
  | Envelope<{}> & { type: 'HEARTBEAT' };

// Host → Client
export type HostMessage =
  | Envelope<{ assignedPlayerId: string; assignedSeat: number | null; fullState: GameState }> & { type: 'WELCOME' }
  | Envelope<{ reason: string }> & { type: 'REJECT' }
  | Envelope<{ state: GameState }> & { type: 'STATE_SNAPSHOT' }
  | Envelope<{ ops: Operation[] }> & { type: 'STATE_PATCH' }
  | Envelope<{ code: string; message: string }> & { type: 'ERROR' }
  | Envelope<GameEvent> & { type: 'EVENT' }
  | Envelope<{}> & { type: 'HEARTBEAT' };

export function encode<M>(msg: M): string {
  return JSON.stringify(msg);
}

export function decode<M = ClientMessage | HostMessage>(raw: string): M | null {
  try {
    return JSON.parse(raw) as M;
  } catch {
    return null;
  }
}
```

**Step 2: Envelope round-trip test**

```ts
// net/__tests__/envelope.test.ts
import { encode, decode, PROTOCOL_VERSION } from '../types';

describe('envelope', () => {
  it('round-trips a WELCOME message', () => {
    const msg = {
      v: PROTOCOL_VERSION,
      type: 'WELCOME' as const,
      seq: 1,
      payload: { assignedPlayerId: 'p1', assignedSeat: 0, fullState: { phase: 'lobby' } as any },
    };
    const round = decode(encode(msg));
    expect(round).toEqual(msg);
  });

  it('decode returns null on invalid JSON', () => {
    expect(decode('not json')).toBeNull();
  });
});
```

**Step 3: Run + commit**

```bash
npm test -- net/__tests__/envelope.test.ts
git add net/
git commit -m "feat(pocketpoker): add network message envelope types"
```

---

### Task 17: Host — WebSocket-over-TCP server wrapper

**Files:**
- Create: `net/host/wsServer.ts`
- Create: `net/host/__tests__/wsServer.test.ts`

**Rationale:** `react-native-tcp-socket` exposes a raw TCP socket; we need to speak WebSocket so any WS client (including our own) works. Rather than implementing RFC 6455 ourselves, we use `react-native-tcp-socket` but frame messages with a length-prefix protocol **for M1 only**, since both host and client are our own app. A future milestone can swap in a full WS implementation for browser-client interop.

**Decision for M1:** Use a simple JSON-lines framing (`JSON\n`) over raw TCP. Call it "LAN wire protocol v1". This avoids the complexity of a WS handshake and masking. Call the envelope file name "wsServer" for continuity with the design doc terminology — we can rename to `tcpServer.ts` in a future cleanup if needed.

**Step 1: Host server shape**

```ts
// net/host/wsServer.ts
import TcpSocket from 'react-native-tcp-socket';
import { encode, decode, type ClientMessage, type HostMessage } from '../types';

export type ClientHandle = {
  id: string;
  send: (msg: HostMessage) => void;
  close: () => void;
};

export type HostServerOptions = {
  port: number;
  onConnect: (client: ClientHandle) => void;
  onMessage: (client: ClientHandle, msg: ClientMessage) => void;
  onDisconnect: (client: ClientHandle) => void;
  onError?: (err: Error) => void;
};

export type HostServer = {
  stop: () => void;
  broadcast: (msg: HostMessage) => void;
  clientCount: () => number;
};

export function startHostServer(opts: HostServerOptions): HostServer {
  let nextId = 1;
  const clients: Map<string, ClientHandle & { _raw: any; _buffer: string }> = new Map();

  const server = TcpSocket.createServer((socket) => {
    const id = `c${nextId++}`;
    const handle: ClientHandle & { _raw: any; _buffer: string } = {
      id,
      _raw: socket,
      _buffer: '',
      send: (msg) => {
        try {
          socket.write(encode(msg) + '\n');
        } catch (e) {
          // Swallow; the disconnect handler will fire.
        }
      },
      close: () => {
        try { socket.destroy(); } catch {}
      },
    };
    clients.set(id, handle);
    opts.onConnect(handle);

    socket.on('data', (chunk) => {
      handle._buffer += chunk.toString();
      let idx: number;
      while ((idx = handle._buffer.indexOf('\n')) >= 0) {
        const line = handle._buffer.slice(0, idx);
        handle._buffer = handle._buffer.slice(idx + 1);
        if (!line) continue;
        const msg = decode<ClientMessage>(line);
        if (msg) opts.onMessage(handle, msg);
      }
    });
    socket.on('close', () => { clients.delete(id); opts.onDisconnect(handle); });
    socket.on('error', (err) => { opts.onError?.(err); });
  });

  server.listen({ port: opts.port, host: '0.0.0.0' });

  return {
    stop: () => { for (const c of clients.values()) c.close(); server.close(); },
    broadcast: (msg) => { for (const c of clients.values()) c.send(msg); },
    clientCount: () => clients.size,
  };
}
```

**Step 2: Unit test with mocked TCP**

Mock `react-native-tcp-socket` so the test runs in Node:

```ts
// net/host/__tests__/wsServer.test.ts
jest.mock('react-native-tcp-socket', () => {
  const { EventEmitter } = require('events');
  type Sock = EventEmitter & { write: jest.Mock; destroy: jest.Mock };
  const sockets: Sock[] = [];
  const server = new EventEmitter() as any;
  server.listen = jest.fn();
  server.close = jest.fn();
  let handler: any = null;
  return {
    __esModule: true,
    default: {
      createServer: (h: any) => { handler = h; return server; },
    },
    __fire: (sock: Sock) => { sockets.push(sock); handler(sock); },
    __sockets: sockets,
  };
});
import TcpSocket from 'react-native-tcp-socket';
import { startHostServer } from '../wsServer';

test('broadcasts to all connected clients', () => {
  const messages: string[] = [];
  const server = startHostServer({
    port: 9999,
    onConnect: () => {},
    onMessage: () => {},
    onDisconnect: () => {},
  });

  const { EventEmitter } = require('events');
  const makeSock = () => {
    const s = new EventEmitter() as any;
    s.write = jest.fn((data) => messages.push(data));
    s.destroy = jest.fn();
    return s;
  };
  const s1 = makeSock(); const s2 = makeSock();
  (TcpSocket as any).__fire(s1);
  (TcpSocket as any).__fire(s2);

  server.broadcast({ v: 1, type: 'ERROR', seq: 0, payload: { code: 'X', message: 'test' } });
  expect(messages.length).toBe(2);
});
```

**Step 3: Run + commit**

```bash
npm test -- net/host/__tests__/wsServer.test.ts
git add net/host/
git commit -m "feat(pocketpoker): LAN TCP host server (line-framed JSON)"
```

---

### Task 18: Host — mDNS advertiser

**Files:**
- Create: `net/host/mdns.ts`
- Create: `net/host/__tests__/mdns.test.ts`

**Step 1: Implementation**

```ts
// net/host/mdns.ts
import Zeroconf from 'react-native-zeroconf';

const SERVICE_TYPE = 'pocketpoker';
const PROTOCOL = 'tcp';

export type MdnsAdvertiseOptions = {
  gameName: string;
  hostPlayer: string;
  port: number;
  playerCount: number;
  maxPlayers: number;
  version: string;
  requiresPin: boolean;
};

export type MdnsAdvertiser = { stop: () => void };

export function advertise(opts: MdnsAdvertiseOptions): MdnsAdvertiser {
  const z = new Zeroconf();
  // react-native-zeroconf's publish signature: publish(type, protocol, domain, name, port, txt)
  z.publishService(SERVICE_TYPE, PROTOCOL, 'local.', opts.gameName, opts.port, {
    hostPlayer: opts.hostPlayer,
    playerCount: String(opts.playerCount),
    maxPlayers: String(opts.maxPlayers),
    version: opts.version,
    requiresPin: opts.requiresPin ? '1' : '0',
  });
  return {
    stop: () => {
      try { z.unpublishService(opts.gameName); } catch {}
      try { z.stop(); } catch {}
    },
  };
}
```

**Step 2: Mock test**

```ts
// net/host/__tests__/mdns.test.ts
jest.mock('react-native-zeroconf', () => {
  class Z {
    publishService = jest.fn();
    unpublishService = jest.fn();
    stop = jest.fn();
  }
  return { __esModule: true, default: Z };
});
import Zeroconf from 'react-native-zeroconf';
import { advertise } from '../mdns';

test('publishes + stops', () => {
  const adv = advertise({
    gameName: 'Kitchen Table',
    hostPlayer: 'Alice',
    port: 8080,
    playerCount: 1,
    maxPlayers: 8,
    version: '0.1.0',
    requiresPin: false,
  });
  expect((Zeroconf as any).prototype.publishService ?? (Zeroconf as any)).toBeDefined();
  adv.stop();
});
```

**Step 3: Run + commit**

```bash
npm test -- net/host/__tests__/mdns.test.ts
git add net/host/mdns.ts net/host/__tests__/mdns.test.ts
git commit -m "feat(pocketpoker): mDNS advertiser for host"
```

---

### Task 19: Host — session orchestrator (engine + net + patches)

**Files:**
- Create: `net/host/session.ts`
- Create: `net/host/__tests__/session.test.ts`

**Step 1: Session shape**

```ts
// net/host/session.ts
import { compare } from 'fast-json-patch';
import { reduce, type GameState, type Intent } from '@/engine';
import { encode, type ClientMessage, type HostMessage, PROTOCOL_VERSION } from '../types';
import { startHostServer, type ClientHandle, type HostServer } from './wsServer';
import { advertise, type MdnsAdvertiser } from './mdns';
import { nanoid } from 'nanoid';

export type StartSessionOptions = {
  gameName: string;
  hostPlayer: { playerId: string; displayName: string; avatarId: string; color: string };
  initialState: GameState;
  port?: number;
  pin?: string;
};

export type HostSession = {
  stop: () => void;
  applyLocalIntent: (intent: Intent) => void;
  getState: () => GameState;
  onStateChange: (listener: (s: GameState) => void) => () => void;
};

export function startHostSession(opts: StartSessionOptions): HostSession {
  let state = opts.initialState;
  let seqOut = 0;
  const pidByClient = new Map<string, string>(); // clientHandleId → playerId
  const listeners: Array<(s: GameState) => void> = [];

  const server: HostServer = startHostServer({
    port: opts.port ?? 8080,
    onConnect: (client) => {
      // Wait for HELLO.
    },
    onMessage: (client, msg) => {
      if (msg.type === 'HELLO') {
        if (opts.pin && msg.payload.pin !== opts.pin) {
          client.send({ v: PROTOCOL_VERSION, type: 'REJECT', seq: ++seqOut, payload: { reason: 'Invalid PIN' } });
          client.close();
          return;
        }
        const playerId = nanoid(10);
        pidByClient.set(client.id, playerId);
        // Run JOIN intent so the engine registers the player.
        const r = reduce(state, {
          kind: 'JOIN', playerId, displayName: msg.payload.playerName, avatarId: msg.payload.avatarId, color: msg.payload.color,
        });
        if (!r.ok) {
          client.send({ v: PROTOCOL_VERSION, type: 'REJECT', seq: ++seqOut, payload: { reason: r.error.message } });
          client.close();
          return;
        }
        state = r.state;
        notify();
        client.send({
          v: PROTOCOL_VERSION, type: 'WELCOME', seq: ++seqOut,
          payload: { assignedPlayerId: playerId, assignedSeat: null, fullState: state },
        });
        broadcastPatch(r.state, state); // empty patch is fine; primarily welcomes the new client
      } else if (msg.type === 'INTENT') {
        handleIntent(client, msg.payload);
      } else if (msg.type === 'REQUEST_SNAPSHOT') {
        client.send({ v: PROTOCOL_VERSION, type: 'STATE_SNAPSHOT', seq: ++seqOut, payload: { state } });
      }
    },
    onDisconnect: (client) => {
      const playerId = pidByClient.get(client.id);
      if (playerId) {
        const r = reduce(state, { kind: 'PAUSE', playerId: opts.hostPlayer.playerId, reason: 'disconnect', affectedPlayerIds: [playerId] });
        if (r.ok) {
          state = r.state;
          broadcastPatch(state, state);
          notify();
        }
        pidByClient.delete(client.id);
      }
    },
  });

  const adv: MdnsAdvertiser = advertise({
    gameName: opts.gameName,
    hostPlayer: opts.hostPlayer.displayName,
    port: opts.port ?? 8080,
    playerCount: countSeated(state),
    maxPlayers: state.config.maxPlayers,
    version: '0.1.0',
    requiresPin: !!opts.pin,
  });

  function handleIntent(client: ClientHandle, intent: Intent) {
    const prev = state;
    const result = reduce(state, intent);
    if (!result.ok) {
      client.send({ v: PROTOCOL_VERSION, type: 'ERROR', seq: ++seqOut, payload: { code: result.error.code, message: result.error.message } });
      return;
    }
    state = result.state;
    broadcastPatch(prev, state);
    for (const ev of result.events) {
      server.broadcast({ v: PROTOCOL_VERSION, type: 'EVENT', seq: ++seqOut, payload: ev });
    }
    notify();
  }

  function broadcastPatch(from: GameState, to: GameState) {
    const ops = compare(from, to);
    if (ops.length === 0) return;
    server.broadcast({ v: PROTOCOL_VERSION, type: 'STATE_PATCH', seq: ++seqOut, payload: { ops } });
  }

  function notify() {
    for (const l of listeners) l(state);
  }

  function countSeated(s: GameState) {
    return s.seats.filter((x) => x !== null).length;
  }

  return {
    stop: () => { server.stop(); adv.stop(); },
    applyLocalIntent: (intent) => {
      const prev = state;
      const r = reduce(state, intent);
      if (!r.ok) return;
      state = r.state;
      broadcastPatch(prev, state);
      notify();
    },
    getState: () => state,
    onStateChange: (l) => {
      listeners.push(l);
      return () => {
        const i = listeners.indexOf(l);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
  };
}
```

**Step 2: Test by mocking server + engine**

Write a unit test that verifies:
- HELLO ⇒ WELCOME.
- Invalid PIN ⇒ REJECT.
- INTENT mutates state and broadcasts STATE_PATCH.
- Disconnect triggers PAUSE.

(Test omitted here for brevity — write 4 focused tests using the same mock harness as Task 17.)

**Step 3: Commit**

```bash
npm test -- net/host/__tests__/session.test.ts
git add net/host/session.ts net/host/__tests__/session.test.ts
git commit -m "feat(pocketpoker): host session (engine + server + mDNS + patching)"
```

---

### Task 20: Client — mDNS browser + WS client

**Files:**
- Create: `net/client/discovery.ts`
- Create: `net/client/wsClient.ts`
- Create: `net/client/__tests__/wsClient.test.ts`

**Step 1: Discovery**

```ts
// net/client/discovery.ts
import Zeroconf from 'react-native-zeroconf';

export type DiscoveredGame = {
  name: string;
  host: string;
  port: number;
  txt: Record<string, string>;
};

export type Discovery = {
  start: () => void;
  stop: () => void;
  onGamesChange: (listener: (games: DiscoveredGame[]) => void) => () => void;
};

export function createDiscovery(): Discovery {
  const z = new Zeroconf();
  const listeners: Array<(g: DiscoveredGame[]) => void> = [];
  const known: Map<string, DiscoveredGame> = new Map();

  const emit = () => { const arr = [...known.values()]; for (const l of listeners) l(arr); };

  z.on('resolved', (service: any) => {
    if (!service?.name) return;
    known.set(service.name, {
      name: service.name,
      host: service.host,
      port: service.port,
      txt: service.txt ?? {},
    });
    emit();
  });
  z.on('remove', (name: string) => { known.delete(name); emit(); });

  return {
    start: () => z.scan('pocketpoker', 'tcp', 'local.'),
    stop: () => { z.stop(); },
    onGamesChange: (l) => {
      listeners.push(l);
      return () => { const i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); };
    },
  };
}
```

**Step 2: WS client (TCP line-framing, mirror of host)**

```ts
// net/client/wsClient.ts
import TcpSocket from 'react-native-tcp-socket';
import { encode, decode, PROTOCOL_VERSION, type ClientMessage, type HostMessage } from '../types';

export type WsClient = {
  send: (msg: ClientMessage) => void;
  close: () => void;
  onMessage: (l: (m: HostMessage) => void) => () => void;
  onClose: (l: () => void) => () => void;
};

export function connect({ host, port }: { host: string; port: number }): WsClient {
  const socket = TcpSocket.createConnection({ host, port }, () => { /* connected */ });
  let buffer = '';
  const msgListeners: Array<(m: HostMessage) => void> = [];
  const closeListeners: Array<() => void> = [];

  socket.on('data', (chunk: any) => {
    buffer += chunk.toString();
    let idx: number;
    while ((idx = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      const msg = decode<HostMessage>(line);
      if (msg) for (const l of msgListeners) l(msg);
    }
  });
  socket.on('close', () => { for (const l of closeListeners) l(); });
  socket.on('error', () => { /* close will fire */ });

  return {
    send: (msg) => { try { socket.write(encode(msg) + '\n'); } catch {} },
    close: () => { try { socket.destroy(); } catch {} },
    onMessage: (l) => { msgListeners.push(l); return () => { const i = msgListeners.indexOf(l); if (i >= 0) msgListeners.splice(i, 1); }; },
    onClose: (l) => { closeListeners.push(l); return () => { const i = closeListeners.indexOf(l); if (i >= 0) closeListeners.splice(i, 1); }; },
  };
}
```

**Step 3: Test + commit**

Test WS client with the same mocking pattern as the host. Verify:
- send writes to socket.
- inbound line is parsed and passed to listener.
- close fires close listeners.

```bash
npm test -- net/client/__tests__/wsClient.test.ts
git add net/client/
git commit -m "feat(pocketpoker): client mDNS discovery + TCP client"
```

---

### Task 21: Client — session (connect + patch applier)

**Files:**
- Create: `net/client/session.ts`
- Create: `net/client/__tests__/session.test.ts`

```ts
// net/client/session.ts
import { applyPatch, type Operation } from 'fast-json-patch';
import { connect, type WsClient } from './wsClient';
import { PROTOCOL_VERSION, type ClientMessage, type HostMessage } from '../types';
import type { GameState, Intent } from '@/engine';

export type ClientSessionOptions = {
  host: string;
  port: number;
  hello: { playerName: string; avatarId: string; color: string; deviceId: string; pin?: string };
  onState: (s: GameState) => void;
  onError?: (code: string, message: string) => void;
  onWelcome?: (playerId: string, initial: GameState) => void;
  onDisconnect?: () => void;
};

export type ClientSession = {
  sendIntent: (intent: Intent) => void;
  close: () => void;
  requestSnapshot: () => void;
};

export function startClientSession(opts: ClientSessionOptions): ClientSession {
  const ws = connect({ host: opts.host, port: opts.port });
  let state: GameState | null = null;
  let lastSeq = 0;
  let seqOut = 0;

  ws.onMessage((msg) => {
    if (msg.seq && msg.seq > lastSeq + 1 && msg.type !== 'WELCOME' && msg.type !== 'STATE_SNAPSHOT') {
      // Gap — request fresh snapshot.
      ws.send({ v: PROTOCOL_VERSION, type: 'REQUEST_SNAPSHOT', seq: ++seqOut, payload: {} });
    }
    lastSeq = msg.seq;
    switch (msg.type) {
      case 'WELCOME':
        state = msg.payload.fullState;
        opts.onWelcome?.(msg.payload.assignedPlayerId, state);
        opts.onState(state);
        break;
      case 'STATE_SNAPSHOT':
        state = msg.payload.state;
        opts.onState(state);
        break;
      case 'STATE_PATCH':
        if (state) {
          state = applyPatch(state, msg.payload.ops as Operation[], false, false).newDocument;
          opts.onState(state);
        }
        break;
      case 'ERROR':
        opts.onError?.(msg.payload.code, msg.payload.message);
        break;
      case 'REJECT':
        opts.onError?.('REJECTED', msg.payload.reason);
        ws.close();
        break;
      case 'EVENT':
      case 'HEARTBEAT':
        // No-op at this layer.
        break;
    }
  });
  ws.onClose(() => opts.onDisconnect?.());

  // Send HELLO immediately.
  ws.send({ v: PROTOCOL_VERSION, type: 'HELLO', seq: ++seqOut, payload: opts.hello });

  return {
    sendIntent: (intent) => ws.send({ v: PROTOCOL_VERSION, type: 'INTENT', seq: ++seqOut, payload: intent }),
    close: () => ws.close(),
    requestSnapshot: () => ws.send({ v: PROTOCOL_VERSION, type: 'REQUEST_SNAPSHOT', seq: ++seqOut, payload: {} }),
  };
}
```

Test: WELCOME populates state; STATE_PATCH applies; gap triggers REQUEST_SNAPSHOT.

Commit:

```bash
npm test -- net/client/__tests__/session.test.ts
git add net/client/session.ts net/client/__tests__/session.test.ts
git commit -m "feat(pocketpoker): client session with patch applier + gap recovery"
```

---

### Task 22: Reconnect + pause UX integration

**Files:**
- Modify: `net/client/session.ts` (add exponential-backoff reconnect)
- Create: `net/client/reconnect.ts`

**Step 1: Implement backoff reconnect**

```ts
// net/client/reconnect.ts
export function exponentialBackoff(attempt: number, baseMs = 500, capMs = 5000): number {
  const exp = Math.min(capMs, baseMs * 2 ** attempt);
  const jitter = Math.random() * (exp * 0.3);
  return exp + jitter;
}
```

Wrap `startClientSession` so that when `onDisconnect` fires, it automatically retries up to N times (default 6 over ~30s), calling `onReconnecting(attempt)` on each try. Surface a final `onGiveUp()` to the UI.

**Step 2: Test backoff maths**

```ts
import { exponentialBackoff } from '../reconnect';

it('caps at capMs', () => {
  const big = exponentialBackoff(20, 500, 5000);
  expect(big).toBeLessThanOrEqual(5000 * 1.3 + 0.1);
});
```

**Step 3: Commit**

```bash
git add net/client/reconnect.ts net/client/session.ts net/client/__tests__/reconnect.test.ts
git commit -m "feat(pocketpoker): client exp-backoff reconnect"
```

---

## Phase 3 — State & Persistence

### Task 23: Zustand UI store

**Files:**
- Create: `stores/uiStore.ts`
- Create: `stores/__tests__/uiStore.test.ts`

```ts
// stores/uiStore.ts
import { create } from 'zustand';

type UiState = {
  activeGameId: string | null;
  setActiveGameId: (id: string | null) => void;
  toast: { message: string; kind: 'info' | 'error' | 'success' } | null;
  showToast: (message: string, kind?: 'info' | 'error' | 'success') => void;
  dismissToast: () => void;
};

export const useUiStore = create<UiState>((set) => ({
  activeGameId: null,
  setActiveGameId: (id) => set({ activeGameId: id }),
  toast: null,
  showToast: (message, kind = 'info') => set({ toast: { message, kind } }),
  dismissToast: () => set({ toast: null }),
}));
```

Test getters and setters. Commit `feat(pocketpoker): UI store`.

---

### Task 24: Network/game state store

**Files:**
- Create: `stores/gameStore.ts`
- Create: `stores/__tests__/gameStore.test.ts`

```ts
// stores/gameStore.ts
import { create } from 'zustand';
import type { GameState, Intent } from '@/engine';
import type { HostSession } from '@/net/host/session';
import type { ClientSession } from '@/net/client/session';

type Role = 'host' | 'client' | 'idle';

type GameStoreState = {
  role: Role;
  state: GameState | null;
  assignedPlayerId: string | null;
  error: { code: string; message: string } | null;

  attachHost: (session: HostSession) => void;
  attachClient: (session: ClientSession, playerId: string) => void;
  detach: () => void;

  sendIntent: (intent: Intent) => void;
  setState: (s: GameState) => void;
  setError: (e: { code: string; message: string } | null) => void;
};

let currentHost: HostSession | null = null;
let currentClient: ClientSession | null = null;

export const useGameStore = create<GameStoreState>((set, get) => ({
  role: 'idle',
  state: null,
  assignedPlayerId: null,
  error: null,

  attachHost: (session) => {
    currentHost = session;
    set({ role: 'host', state: session.getState() });
    session.onStateChange((s) => set({ state: s }));
  },
  attachClient: (session, playerId) => {
    currentClient = session;
    set({ role: 'client', assignedPlayerId: playerId });
  },
  detach: () => {
    currentHost?.stop();
    currentClient?.close();
    currentHost = null;
    currentClient = null;
    set({ role: 'idle', state: null, assignedPlayerId: null, error: null });
  },
  sendIntent: (intent) => {
    if (get().role === 'host' && currentHost) currentHost.applyLocalIntent(intent);
    else if (get().role === 'client' && currentClient) currentClient.sendIntent(intent);
  },
  setState: (s) => set({ state: s }),
  setError: (e) => set({ error: e }),
}));
```

Tests: role transitions, sendIntent routes correctly to host vs client mock. Commit `feat(pocketpoker): game store`.

---

### Task 25: SQLite player profile + stats

**Files:**
- Create: `services/db.ts`
- Create: `services/profile.ts`
- Create: `services/stats.ts`
- Create: `services/__tests__/stats.test.ts`

**Step 1: DB init**

```ts
// services/db.ts
import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync('pocketpoker.db');
  await _db.execAsync(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      display_name TEXT NOT NULL,
      avatar_id TEXT NOT NULL,
      color TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS stats (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      hands_played INTEGER NOT NULL DEFAULT 0,
      hands_won INTEGER NOT NULL DEFAULT 0,
      biggest_pot INTEGER NOT NULL DEFAULT 0,
      total_pot_won INTEGER NOT NULL DEFAULT 0,
      games_played INTEGER NOT NULL DEFAULT 0
    );
    INSERT OR IGNORE INTO stats (id) VALUES (1);
  `);
  return _db;
}
```

**Step 2: Profile helpers**

```ts
// services/profile.ts
import { getDb } from './db';

export type Profile = { displayName: string; avatarId: string; color: string };

export async function loadProfile(): Promise<Profile | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ display_name: string; avatar_id: string; color: string }>(
    'SELECT display_name, avatar_id, color FROM profile WHERE id = 1',
  );
  return row ? { displayName: row.display_name, avatarId: row.avatar_id, color: row.color } : null;
}

export async function saveProfile(p: Profile): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO profile (id, display_name, avatar_id, color) VALUES (1, ?, ?, ?)',
    p.displayName, p.avatarId, p.color,
  );
}
```

**Step 3: Stats helpers**

```ts
// services/stats.ts
import { getDb } from './db';

export type Stats = {
  handsPlayed: number;
  handsWon: number;
  biggestPot: number;
  totalPotWon: number;
  gamesPlayed: number;
};

export async function loadStats(): Promise<Stats> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>('SELECT * FROM stats WHERE id = 1');
  return {
    handsPlayed: row?.hands_played ?? 0,
    handsWon: row?.hands_won ?? 0,
    biggestPot: row?.biggest_pot ?? 0,
    totalPotWon: row?.total_pot_won ?? 0,
    gamesPlayed: row?.games_played ?? 0,
  };
}

export async function recordHand(args: { won: boolean; potSize: number }): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE stats SET
       hands_played = hands_played + 1,
       hands_won = hands_won + ?,
       total_pot_won = total_pot_won + ?,
       biggest_pot = CASE WHEN ? > biggest_pot THEN ? ELSE biggest_pot END
     WHERE id = 1`,
    args.won ? 1 : 0, args.won ? args.potSize : 0, args.potSize, args.potSize,
  );
}

export async function recordGameStarted(): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE stats SET games_played = games_played + 1 WHERE id = 1');
}
```

**Step 4: Test with mocked SQLite**

```ts
// services/__tests__/stats.test.ts
jest.mock('expo-sqlite', () => {
  const store: any = { profile: null, stats: { hands_played: 0, hands_won: 0, biggest_pot: 0, total_pot_won: 0, games_played: 0 } };
  return {
    __esModule: true,
    openDatabaseAsync: async () => ({
      execAsync: async () => {},
      getFirstAsync: async (sql: string) => sql.includes('profile') ? store.profile : { id: 1, ...store.stats },
      runAsync: async (sql: string, ...args: any[]) => {
        if (sql.startsWith('INSERT OR REPLACE INTO profile')) {
          store.profile = { display_name: args[0], avatar_id: args[1], color: args[2] };
        } else if (sql.startsWith('UPDATE stats SET\n       hands_played')) {
          const won = args[0] as number;
          const wonAmt = args[1] as number;
          const pot = args[2] as number;
          store.stats.hands_played += 1;
          store.stats.hands_won += won;
          store.stats.total_pot_won += wonAmt;
          if (pot > store.stats.biggest_pot) store.stats.biggest_pot = pot;
        } else if (sql.startsWith('UPDATE stats SET games_played')) {
          store.stats.games_played += 1;
        }
      },
    }),
  };
});

import { recordHand, loadStats, recordGameStarted } from '../stats';

test('recordHand bumps stats', async () => {
  await recordHand({ won: true, potSize: 200 });
  await recordHand({ won: false, potSize: 50 });
  const s = await loadStats();
  expect(s.handsPlayed).toBe(2);
  expect(s.handsWon).toBe(1);
  expect(s.biggestPot).toBe(200);
  expect(s.totalPotWon).toBe(200);
});
```

**Step 5: Commit**

```bash
npm test -- services/__tests__/stats.test.ts
git add services/
git commit -m "feat(pocketpoker): SQLite profile + stats services"
```

---

### Task 26: Wire stats to game events

**Files:**
- Create: `hooks/useStatsRecorder.ts`
- Create: `hooks/__tests__/useStatsRecorder.test.ts`

A host-only hook that subscribes to the game store and records hand outcomes as they occur. Listens for `POT_AWARDED` events (wait — events aren't in the store; we'll subscribe to state diffs instead: on phase transition from showdown/river → lobby, compute the winner from the stack delta).

Simpler approach: subscribe to state, and when `handNumber` increments, record the just-finished hand using the snapshot from `previousState`.

```ts
// hooks/useStatsRecorder.ts
import { useEffect, useRef } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { recordGameStarted, recordHand } from '@/services/stats';
import type { GameState } from '@/engine';

export function useStatsRecorder(myPlayerId: string | null) {
  const prev = useRef<GameState | null>(null);
  useEffect(() => {
    const unsub = useGameStore.subscribe((s) => {
      const state = s.state;
      if (!state) { prev.current = null; return; }
      const p = prev.current;
      if (!p) { prev.current = state; return; }

      // Detect start of new hand: handNumber increased.
      if (state.handNumber > p.handNumber) {
        // A hand ended between p and state. Compute whether *my* player won the pot.
        const myPrevSeat = p.seats.find((x) => x?.playerId === myPlayerId);
        const myNewSeat = state.seats.find((x) => x?.playerId === myPlayerId);
        if (myPrevSeat && myNewSeat) {
          const delta = myNewSeat.stack - myPrevSeat.stack;
          const wonSomething = delta > 0;
          const potEstimate = Math.abs(delta); // rough — good enough for M1
          recordHand({ won: wonSomething, potSize: potEstimate }).catch(() => {});
        }
      }
      prev.current = state;
    });
    return () => unsub();
  }, [myPlayerId]);
}
```

Also create a startup hook that calls `recordGameStarted` once per session.

Commit: `feat(pocketpoker): record lifetime stats from game events`.

---

## Phase 4 — Design System

### Task 27: Theme provider + hook

**Files:**
- Create: `components/shared/ThemeProvider.tsx`
- Create: `hooks/useTheme.ts`

```tsx
// components/shared/ThemeProvider.tsx
import { createContext, type PropsWithChildren } from 'react';
import { theme, type Theme } from '@/constants';

export const ThemeContext = createContext<Theme>(theme);

export function ThemeProvider({ children }: PropsWithChildren) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}
```

```ts
// hooks/useTheme.ts
import { useContext } from 'react';
import { ThemeContext } from '@/components/shared/ThemeProvider';
export const useTheme = () => useContext(ThemeContext);
```

Wrap `app/_layout.tsx` in `<ThemeProvider>`.

Commit: `feat(pocketpoker): theme provider + useTheme hook`.

---

### Task 28: Button component

**Files:**
- Create: `components/ui/Button.tsx`
- Create: `components/ui/__tests__/Button.test.tsx`

```tsx
// components/ui/Button.tsx
import { Pressable, Text, StyleSheet, type PressableProps } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';

export type ButtonProps = Omit<PressableProps, 'onPress' | 'children'> & {
  label: string;
  onPress?: () => void;
  kind?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  haptic?: 'light' | 'medium' | 'heavy' | false;
};

export function Button({ label, onPress, kind = 'primary', size = 'md', fullWidth, haptic = 'light', disabled, ...rest }: ButtonProps) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.colors.accent : kind === 'danger' ? t.colors.danger : kind === 'secondary' ? t.colors.surfaceElevated : 'transparent';
  const fg = kind === 'primary' ? t.colors.textInverse : kind === 'danger' ? '#FFFFFF' : t.colors.text;
  const pad = size === 'sm' ? t.spacing.sm : size === 'lg' ? t.spacing.xl : t.spacing.lg;
  const height = size === 'sm' ? 36 : size === 'lg' ? 56 : 48;

  const handlePress = () => {
    if (haptic) Haptics.impactAsync(
      haptic === 'heavy' ? Haptics.ImpactFeedbackStyle.Heavy :
      haptic === 'medium' ? Haptics.ImpactFeedbackStyle.Medium :
      Haptics.ImpactFeedbackStyle.Light,
    );
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg, paddingHorizontal: pad, height, borderRadius: t.radii.lg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1, alignSelf: fullWidth ? 'stretch' : 'center' },
      ]}
      {...rest}
    >
      <Text style={[styles.text, { color: fg }, t.typography.bodyLarge, { fontWeight: '800' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  text: { letterSpacing: 0.3 },
});
```

Tests: label visible, press fires callback, disabled blocks callback, haptic called.

Commit: `feat(pocketpoker): Button component`.

---

### Task 29: ChipStack component

**Files:**
- Create: `components/ui/ChipStack.tsx`
- Create: `components/ui/__tests__/ChipStack.test.tsx`

A component that renders a stack of stylized chips sized to represent an amount. For M1, keep it simple: a pill with the number and a small chip icon. Animation is a bonus.

```tsx
// components/ui/ChipStack.tsx
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export type ChipStackProps = {
  amount: number;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'neutral' | 'highlight';
};

export function ChipStack({ amount, size = 'md', tone = 'neutral' }: ChipStackProps) {
  const t = useTheme();
  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 20 : 14;
  const height = size === 'sm' ? 20 : size === 'lg' ? 36 : 28;
  const bg = tone === 'highlight' ? t.colors.accent : t.colors.surfaceElevated;
  const fg = tone === 'highlight' ? t.colors.textInverse : t.colors.text;
  return (
    <View style={[styles.pill, { backgroundColor: bg, height, paddingHorizontal: height * 0.45, borderRadius: height / 2 }]}>
      <Text style={{ color: fg, fontSize, fontWeight: '800' }}>{amount.toLocaleString()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
});
```

Test: renders amount; "1000" becomes "1,000".

Commit: `feat(pocketpoker): ChipStack component`.

---

### Task 30: Seat component

**Files:**
- Create: `components/ui/Seat.tsx`

Renders a single seat at the table: avatar (simple colored circle + initial), name, stack, dealer/SB/BB badge, current-bet chip count, fold overlay when folded, ring highlight when acting.

API:

```tsx
export type SeatViewProps = {
  seat: Seat | null;
  isDealer: boolean;
  isSB: boolean;
  isBB: boolean;
  isActing: boolean;
  layout: 'compact' | 'full';
};
```

Test: renders name + stack; shows dealer badge when isDealer; shows acting ring.

Commit: `feat(pocketpoker): Seat component`.

---

### Task 31: Pot display component

**Files:**
- Create: `components/ui/PotDisplay.tsx`

```tsx
// components/ui/PotDisplay.tsx
import { View, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export function PotDisplay({ amount }: { amount: number }) {
  const t = useTheme();
  return (
    <View accessibilityLabel={`Pot ${amount}`}>
      <Text style={{ color: t.colors.textMuted, fontSize: 12, textAlign: 'center' }}>POT</Text>
      <Text style={[t.typography.pot, { color: t.colors.accent, textAlign: 'center' }]}>{amount.toLocaleString()}</Text>
    </View>
  );
}
```

Test + commit: `feat(pocketpoker): PotDisplay component`.

---

## Phase 5 — Screens

### Task 32: Tab layout + Home screen

**Files:**
- Create: `app/(tabs)/_layout.tsx`
- Modify: `app/index.tsx` → move into `app/(tabs)/index.tsx`
- Create: `app/(tabs)/stats.tsx`
- Create: `app/(tabs)/settings.tsx`

```tsx
// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { Home, BarChart3, Settings } from 'lucide-react-native';

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarStyle: { backgroundColor: t.colors.surface, borderTopColor: t.colors.border },
      tabBarActiveTintColor: t.colors.accent,
      tabBarInactiveTintColor: t.colors.textMuted,
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <Home color={color} size={22} /> }} />
      <Tabs.Screen name="stats" options={{ title: 'Stats', tabBarIcon: ({ color }) => <BarChart3 color={color} size={22} /> }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: ({ color }) => <Settings color={color} size={22} /> }} />
    </Tabs>
  );
}
```

`app/(tabs)/index.tsx` — Home screen:

```tsx
import { View, Text, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/Button';

export default function Home() {
  const t = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ flex: 1, padding: t.spacing['2xl'], justifyContent: 'center', gap: t.spacing['2xl'] }}>
        <Text style={[t.typography.display, { color: t.colors.text, textAlign: 'center' }]}>PocketPoker</Text>
        <Text style={[t.typography.bodyLarge, { color: t.colors.textMuted, textAlign: 'center' }]}>Your phone is the chips.</Text>
        <View style={{ gap: t.spacing.lg }}>
          <Link href="/host/new" asChild><Button label="Host Game" fullWidth size="lg" /></Link>
          <Link href="/join" asChild><Button label="Join Game" kind="secondary" fullWidth size="lg" /></Link>
        </View>
      </View>
    </SafeAreaView>
  );
}
```

Stubs for `stats.tsx` and `settings.tsx` (real content in Tasks 37–38).

Commit: `feat(pocketpoker): tab layout + home screen`.

---

### Task 33: Host Setup screen

**Files:**
- Create: `app/host/_layout.tsx`
- Create: `app/host/new.tsx`
- Create: `hooks/useHostNewForm.ts`

Screen fields: table name, mode (locked to physical for M1), SB/BB (preset buttons + custom), ante, starting stack, max players, optional PIN. On submit, start a host session with `createInitialState` and navigate to lobby.

Use `react-hook-form` + `zod` for validation.

Commit: `feat(pocketpoker): host setup screen`.

---

### Task 34: Join screen

**Files:**
- Create: `app/join.tsx`
- Create: `hooks/useDiscoveredGames.ts`

Lists games from `createDiscovery().onGamesChange`. Tap a game → collect PIN (if required) + navigate to lobby connected as client. Manual-IP fallback: text field + connect button.

Commit: `feat(pocketpoker): join screen + discovery hook`.

---

### Task 35: Lobby screen

**Files:**
- Create: `app/lobby/[gameId].tsx`
- Create: `components/shared/SeatPicker.tsx`

Shows the 8 seats. Empty seats are tappable ⇒ sends `SIT_DOWN` intent. Occupied seats show the player. Host-only "Start Hand" button appears when ≥2 seats are occupied.

Commit: `feat(pocketpoker): lobby screen + seat picker`.

---

### Task 36: Table screen (physical mode)

**Files:**
- Create: `app/table/[gameId].tsx`
- Create: `components/shared/FeltLayout.tsx`
- Create: `components/shared/ActionBar.tsx`
- Create: `components/shared/DealerControls.tsx`
- Create: `components/shared/PauseBanner.tsx`

Biggest screen. Subscribe to `useGameStore`. Render:
- Top strip: pot, currentBet, phase name, hand #.
- Felt: seats in arc (2–4 across top, 5–6 wrap, 7–8 split top/sides). Dealer/SB/BB badges + current-bet chips in front of each.
- Your seat (bottom, fixed): prominent stack.
- ActionBar (your turn): Fold / Check-or-Call / Raise (modal slider).
- DealerControls (dealer, not acting): "Reveal Flop" / "Reveal Turn" / "Reveal River" / "Declare Winner" — phase-gated UI only (no engine intent in physical mode).
- PauseBanner: when `state.phase === 'paused'`.

ActionBar uses the Button component; raise modal uses a `react-native` Slider or a chip-preset grid.

Test: table renders for a canned state; ActionBar shows appropriate buttons per currentBet vs myBet.

Commit sub-tasks:
- `feat(pocketpoker): felt layout`
- `feat(pocketpoker): action bar`
- `feat(pocketpoker): dealer controls + pause banner`
- `feat(pocketpoker): table screen wiring`

---

### Task 37: Hand Summary screen

**Files:**
- Create: `app/summary/[gameId].tsx`

Shown after the dealer declares a winner. Displays winner name + pot awarded. CTA: "Next Hand" → sends `START_HAND` → navigate back to table.

Commit: `feat(pocketpoker): hand summary screen`.

---

### Task 38: Stats + Settings screens

**Files:**
- Modify: `app/(tabs)/stats.tsx`
- Modify: `app/(tabs)/settings.tsx`

**Stats** loads from `loadStats()` on focus. Shows: Hands Played, Hands Won, Win Rate %, Biggest Pot, Total Pot Won, Games Played.

**Settings** loads/saves profile via `loadProfile`/`saveProfile`. Fields: display name, avatar color picker (8 presets), avatar "letter" (first letter auto). Also shows app version + "Clear Stats" danger button.

Commit: `feat(pocketpoker): stats + settings screens`.

---

## Phase 6 — Integration & Smoke

### Task 39: Keep-awake on host + app version

**Files:**
- Modify: `net/host/session.ts` (activate + deactivate `expo-keep-awake`)
- Modify: `app.json` version → 0.1.0 for M1

```ts
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
```

Call `activateKeepAwakeAsync('pocketpoker')` when `startHostSession` fires and `deactivateKeepAwake('pocketpoker')` when it stops.

Commit: `feat(pocketpoker): keep host awake during active game`.

---

### Task 40: Manual cross-platform smoke checklist

**Files:**
- Create: `docs/m1-smoke-checklist.md`

Document and run through a 15-step manual checklist covering:

1. iOS Simulator hosts, Android Emulator joins. mDNS discovery works.
2. Android Emulator hosts, iOS Simulator joins.
3. 3-player hand: preflop → fold → winner by walkover.
4. 3-player hand: full showdown → dealer declares winner.
5. All-in with short stack → side pot → multi-winner declaration.
6. Pause-on-disconnect banner appears when one client force-closes.
7. Reconnect succeeds when that client re-opens.
8. Host disconnect → "Host lost" banner on all clients.
9. Background + foreground host app → game resumes cleanly.
10. Rotate device → UI reflows (we only support portrait; ensure portrait lock works).
11. Low-battery visible to user (mock or wait).
12. Stats increment correctly after a won / lost hand.
13. Profile edit persists across app restart.
14. "Undo last hand" reverses the last winner declaration.
15. Two devices with identical display names → both joinable, distinguished by color.

Fill in any gaps discovered during smoke — fix immediately; treat the checklist as pass/fail.

Commit: `docs(pocketpoker): m1 smoke checklist`.

---

### Task 41: README + session log update

**Files:**
- Create: `Apps/PocketPoker/README.md`
- Modify: `Apps/PocketPoker/.claude/session-log.md`

**README** covers:

- What the app is.
- How to run dev (`npx expo start`).
- Tech stack + key directories (`app/`, `engine/`, `net/`, `components/`, `stores/`, `services/`).
- Link to design doc and plan.
- Known gaps: card selector, virtual deck, tracked mode (post-M1).

**session-log.md** gets a new entry summarizing the M1 build (dated 2026-04-16 onward).

Commit: `docs(pocketpoker): add README + session log entry`.

---

## Appendix — Coding conventions recap

- **No `any`**: all code is strict TypeScript. Where we must narrow from runtime JSON, use explicit type guards.
- **No emojis in code**: the UI should still be playful via design, not emoji-in-source.
- **No comments that narrate the obvious**: only comments explaining WHY.
- **Imports via `@/` alias** everywhere; no `../../../engine/types` paths.
- **Naming**: Components PascalCase (`Button.tsx`), hooks `useFoo.ts`, services `fooService.ts`, screens `Screen.tsx` suffix only if not already at the Expo Router path.
- **TDD discipline**: engine tasks are strict TDD. Screens/components test behavior only (not pixel layout).

## Appendix — Expected test counts by task (sanity)

| Task | Tests added |
|---|---|
| 6  | 0 (types) |
| 7  | 4 |
| 8  | 4 |
| 9  | ~10 |
| 10 | 4 |
| 12 | 3 |
| 13 | 4 |
| 14 | 3 |
| 15 | 3 |
| 16 | 2 |
| 17 | 3 |
| 19 | 4 |
| 21 | 3 |
| 24 | 4 |
| 25 | 3 |
| 28–31 | ~2 each |
| 32–38 | ~1 each (RNTL behavior) |

**Target coverage end of M1**: engine ≥ 90 %, network layer ≥ 60 %, UI components smoke tests only.

---

**END OF PLAN.**
