# PocketPoker — Design Document

**Date:** 2026-04-16
**Status:** Approved — ready for implementation planning
**Platform:** React Native + Expo (SDK 54+), iOS + Android

## 1. Summary

PocketPoker is a mobile HUD / assistant for real-life Texas Hold'em home games. It replaces chips, dealer button, blind badges, and pot with phones over a local Wi-Fi network. No server. No internet required.

Three play modes:

1. **Physical** (default) — app tracks chips/pot/rotation; humans deal cards and judge the winner.
2. **Virtual** — app deals cards digitally; no physical deck.
3. **Tracked** — physical deck, but cards are entered into the app so it can auto-determine the winner.

Target player count: 2–8. Platforms: iOS + Android, both at launch.

## 2. Decisions Locked In

| Decision | Choice | Rationale |
|---|---|---|
| MVP scope | All three modes | User explicit choice |
| Transport | Wi-Fi LAN (mDNS + WebSockets) | No-server constraint; ~100% of home-game venues have Wi-Fi |
| Max players | 8 | Covers home-game + small tournament; phone-readable layout |
| Variant | Texas Hold'em, No-Limit only | Dominant variant; matches described flow |
| Identity | Device-local profile | No server; still supports lifetime stats |
| Disconnect | Pause-and-wait, host-drop ends game | Mirrors real poker ("we'll wait for him"); avoids host-migration complexity |
| Monetization | Free, no ads | MVP only — revisit post-launch |
| Visual style | Clean modern dark, Balatro-inspired character | User choice |
| State sync | Host-authoritative | Simplest correct solution; matches how real poker works |

## 3. Architecture

### 3.1 Runtime roles

One React Native + Expo binary with two runtime roles selected at game start:

- **Host** — runs the mDNS advertiser, WebSocket server, and the game engine. Only role that mutates state.
- **Client** — runs mDNS browser, WebSocket client, and a pure render loop over received state.

### 3.2 Host components

1. **mDNS advertiser** via `react-native-zeroconf` — advertises `_pocketpoker._tcp.local.` with TXT record: `gameName`, `hostPlayer`, `playerCount`, `maxPlayers`, `version`, `requiresPin`.
2. **WebSocket server** on port 8080 via `react-native-tcp-socket` + WS framing (or a Hermes-compatible `ws` adapter).
3. **Game engine** — pure-function state machine in TypeScript, lives in `Shared/engine/`, no React or network dependencies. `reduce(state, intent) → { state, events, error? }`.

### 3.3 Client components

1. **mDNS browser** — discovers nearby games, shows lobby list.
2. **WebSocket client** — sends intents, receives `STATE_SNAPSHOT` on connect and `STATE_PATCH` deltas thereafter.
3. **Render loop** — pure function of received state. No client-side prediction in v1.

### 3.4 Single source of truth

Host engine state. Clients render from host broadcasts. Latency on LAN is <100 ms end-to-end; prediction is unnecessary for a turn-based game.

### 3.5 Persistence

Local SQLite via `expo-sqlite`:

- Player profile (name, avatar, color).
- Lifetime stats (hands played, biggest pot, games won, etc.).
- Per-game hand history (exportable as CSV/PDF post-MVP).

No cloud sync.

### 3.6 Stack fit

Inherits the AppDev `tabs-app` template: Expo Router (file-based), Zustand for local UI state, custom design tokens, React Native Testing Library + Jest. TanStack Query is not used (no HTTP); replaced by a thin network store that mirrors host broadcasts.

## 4. Networking Protocol

### 4.1 Discovery

Service type: `_pocketpoker._tcp.local.`
TXT record keys: `gameName`, `hostPlayer`, `playerCount`, `maxPlayers`, `version`, `requiresPin`.

### 4.2 Join flow

1. Client scans the LAN and shows a list of visible games.
2. Client taps a game → opens a WebSocket to the host's IP:port.
3. First message: `HELLO { playerName, avatarId, color, deviceId, pin? }`.
4. Host validates (PIN correct, table not full, version compatible) → responds with either `WELCOME { assignedSeat, fullState }` or `REJECT { reason }`.
5. Host broadcasts `PLAYER_JOINED` to all other clients.

### 4.3 Message envelope

```
{ v: 1, type: string, seq: number, payload: object }
```

`seq` is monotonic per-sender. Host's outbound `seq` is global across all clients.

### 4.4 Client → Host intents

- `JOIN`, `LEAVE`
- `ACTION { kind: 'check' | 'call' | 'raise' | 'fold' | 'all-in', amount? }`
- `INSERT_CARDS { slot: 'hole' | 'flop' | 'turn' | 'river', cards: Card[] }`
- `DECLARE_WINNER { playerId }` — dealer-only, physical mode
- `KICK_PLAYER { playerId }` — host-only
- `PAUSE`, `RESUME`

### 4.5 Host → Clients events

- `STATE_SNAPSHOT { fullState }` — sent on connect or on request.
- `STATE_PATCH { ops: JsonPatchOp[], seq }` — delta on each mutation.
- `ERROR { code, message }` — targeted to the sender on invalid intent.
- `CHAT { from, text }` — optional stretch goal.

### 4.6 Patch filtering

Hole cards are **only** sent to the owning player. Host applies a per-recipient filter on every outbound patch — redacts any `state.seats[i].holeCards` changes for recipients other than seat `i`.

### 4.7 Sync recovery

If a client receives a `STATE_PATCH` with `seq` that skips its local sequence counter, it requests a fresh snapshot via `REQUEST_SNAPSHOT`. Host responds with `STATE_SNAPSHOT`.

### 4.8 Security

- Optional 4-digit **table PIN** set at host setup, validated in `HELLO`.
- Rate limit per client: 10 intents/sec (drop excess, log warning).
- No TLS — LAN-only game, PIN is sufficient for the threat model.

## 5. Game State Machine

Pure deterministic reducer. Lives in `Shared/engine/`, framework-agnostic.

### 5.1 State shape

```ts
type GameState = {
  phase: 'lobby' | 'hand_setup' | 'preflop' | 'flop' | 'turn' | 'river' | 'showdown' | 'paused' | 'ended';
  mode: 'physical' | 'virtual' | 'tracked';
  config: {
    blinds: { sb: number; bb: number };
    ante: number;
    startingStack: number;
    maxPlayers: number;
  };
  seats: (Seat | null)[]; // fixed size 8
  dealerSeat: number;
  smallBlindSeat: number;
  bigBlindSeat: number;
  actingSeat: number | null;
  pot: { main: number; sidePots: SidePot[] };
  currentBet: number;
  minRaise: number;
  lastAggressorSeat: number | null;
  board: { flop?: [Card, Card, Card]; turn?: Card; river?: Card };
  deck?: Card[]; // virtual mode only, host-only (never serialized outbound)
  handNumber: number;
  actionHistory: ActionRecord[];
  pausedReason?: { type: 'disconnect' | 'manual'; playerIds: string[] };
};
```

### 5.2 Phase transitions

```
lobby
  → hand_setup (host starts hand)
  → preflop (cards dealt/marked; blinds posted)
    → flop (bets resolved)
      → turn (bets resolved)
        → river (bets resolved)
          → showdown (bets resolved)
            → hand_setup (dealer rotates; next hand)
```

### 5.3 Mode branches

**Physical mode**

- No `deck`, no `board`.
- Dealer taps "Flop laid out" / "Turn" / "River" to progress phases (the engine does not know what the cards are).
- Winner chosen manually via `DECLARE_WINNER` intent.

**Virtual mode**

- Host shuffles `deck` at `hand_setup` (Fisher-Yates, Node `crypto.randomBytes` for entropy).
- Engine deals 2 hole cards per seated player, stored in `seat.holeCards`.
- `board.flop` filled at flop-start, `turn` at turn-start, `river` at river-start.
- Showdown auto-resolves via hand evaluator.

**Tracked mode**

- Like physical (no `deck`), but `board` is filled via `INSERT_CARDS` intents (dealer) and `seat.holeCards` via `INSERT_CARDS` from each remaining player at showdown.
- Engine auto-resolves showdown using the same evaluator as virtual mode.

### 5.4 Hand evaluation

`pokersolver` (or a vetted 7-card evaluator) wrapped behind a `evaluateHand(holeCards, board) → HandRank` function so we can swap implementations.

### 5.5 Side pots

Standard algorithm: when one or more players are all-in, sort contributors by stake, peel off pot layers, assign each layer only to eligible seats. Unit-tested exhaustively.

## 6. Screens & Navigation

File-based routing via Expo Router. Tab nav only at the "home" layer; games are full-screen.

```
(tabs)
├── index               → HomeScreen
├── stats               → StatsScreen
└── settings            → SettingsScreen

(game) [non-tab stack, full-screen]
├── host/new            → HostSetupScreen
├── join                → JoinScreen
├── lobby/[gameId]      → LobbyScreen
├── table/[gameId]      → TableScreen
└── summary/[gameId]    → HandSummaryScreen
```

### 6.1 TableScreen layout

- **Top strip**: pot total, current bet, phase indicator, hand #.
- **Middle (felt area)**:
  - Community cards row (virtual/tracked only; hidden in physical).
  - Seats on a curved arc around the top half (2–4 players across top, 5–8 wrap to sides). Each seat: avatar, name, stack, dealer/SB/BB badge, current-bet chips, action label, fold overlay when folded.
- **Your seat (bottom, always)**: larger; shows hole cards face-up (virtual/tracked); prominent stack.
- **Action bar (bottom, on your turn)**: Fold / Check-or-Call / Raise (slider + presets). Thumb-reachable, haptic on press.
- **Dealer controls (bottom, dealer not acting)**: "Deal" / "Reveal Flop" / "Reveal Turn" / "Reveal River" / "Declare Winner" — only the phase-relevant one shown.

### 6.2 HomeScreen

Balatro-clean aesthetic. Two large "Host Game" and "Join Game" cards. Stats ribbon (hands played, biggest pot, current streak). Recent games list.

## 7. Card Selector UX

Two-step modal, deliberately chunky for dim-lit poker tables.

- **Step 1 — Suit**: 2×2 grid of four giant suit tiles (♠ ♥ ♦ ♣). Haptic tick on tap.
- **Step 2 — Rank**: 4×4 grid of 13 rank tiles + back (A K Q J / 10 9 8 7 / 6 5 4 3 / 2 + Back). Suit color carried through as a chip/border.

**Auto-exclusion**: already-dealt cards in the current game are greyed out and unselectable (prevents "two Aces of Spades" bug).

**Shortcuts**:

- Swipe-left on a confirmed card → undo (host approval if not yours).
- Long-press on a confirmed card → re-edit.
- Multi-card fast-entry for flop: selector stays open until 3 cards are entered.

**Dimensions**: 4×4 grid on a 390 pt-wide iPhone gives ~90 pt tappable tiles (> Apple 44 pt minimum, thumb-reachable one-handed).

**Accessibility**: VoiceOver reads "Ace of Spades, available" / "King of Hearts, already used." Dynamic Type respected.

**Motion**: 150–200 ms spring transitions between steps. Balatro-style satisfying "thunk" haptic on confirm.

## 8. Data Flow — worked example

Example: a player raises to 200.

1. Player taps "Raise" on their phone; slider; picks 200; confirms.
2. Client sends `{ v:1, type:'ACTION', seq:42, payload:{ kind:'raise', amount:200 } }` to host over WS.
3. Host hands message to engine: `engine.reduce(currentState, intent)`.
4. Engine validates: it is this player's turn; 200 ≥ currentBet + minRaise; player has ≥ 200 chips.
5. Engine returns `{ newState, events:[PotIncreased, ActingSeatAdvanced] }`.
6. Host stores `newState`; computes JSON-patch from old → new.
7. Host broadcasts `STATE_PATCH` to each client with per-recipient hole-card filter applied.
8. Clients apply patch; re-render — chip-stack animation, chips-to-pot slide, dealer-ring advances, next player's phone vibrates + shows action bar.
9. Host appends `{ intent, stateHash }` to `actionHistory`.

**Latency budget**: <100 ms from tap to remote re-render on LAN.

**On validation failure**: host sends `ERROR { code:'INVALID_ACTION', reason }` to only the sender. Sender's UI shakes the action bar. Other clients see nothing.

## 9. Error Handling & Edge Cases

### Explicitly handled in v1

- **Player disconnect** → hand pauses, banner "Waiting for Alice…", timer (default 2 min) before host can mark them "sitting out" (auto-fold on future hands).
- **Host disconnect** → all clients show "Host lost. Game ended." Completed hands' stats preserved. Current hand voided.
- **Wi-Fi loss on client** → WS exp-backoff reconnect for 30 s, then manual retry button. Host holds state.
- **Phone sleep on host** → `expo-keep-awake` during active game. Warning shown at host setup.
- **Wrong card inserted** → long-press to edit, patch propagates.
- **Wrong winner declared (physical)** → "Undo last hand" available until next hand starts; full rewind via `actionHistory`.
- **App backgrounded** → state persisted on every mutation; on foreground, client reconnects + requests snapshot.
- **Low battery warning** on host at 20 % and 10 %.

### Explicitly NOT handled (YAGNI for v1)

- Host migration mid-game.
- Cheating by host (friendly home game threat model).
- Tournament blind timer (manual "up blinds" button exists).
- Rebuys / add-ons / chip color-up (host can manually adjust any stack).
- Internet / remote play.

## 10. Testing Strategy

### Layer 1 — Engine unit tests (primary)

Target 100 % coverage of `Shared/engine/`. Fixture-driven:

```
given: state JSON
intent: { type, payload }
expect: new state JSON + events
```

Covers betting rules, side-pot math, phase transitions, hand evaluation, dealer/blind rotation, all three modes. ~100–200 tests. Jest, runs in under 1 s.

### Layer 2 — Component + integration tests (targeted)

- Card selector: full interaction (suit → rank → excluded → confirm) via RNTL.
- Action bar: raise slider, min-raise enforcement, haptics.
- Network store: sequenced `STATE_PATCH` convergence; gap detection → snapshot request.
- WS handshake: mock server, verify `HELLO` / `WELCOME` / `REJECT` paths, PIN flow.

### Layer 3 — Manual cross-platform smoke (pre-release)

Checklist on iOS Simulator + Android Emulator + one physical device each:

- Host on iOS, join from Android (and vice versa). mDNS discovery works.
- Complete a full hand in each of the three modes.
- Kill host app mid-hand; clients show correct banner.
- Background + return works; reconnect succeeds.
- Card selector respects Dynamic Type / Large Text.

### Not in v1

E2E automation (Detox/Maestro), load testing, fuzz testing.

**CI**: Jest on every push. Manual smoke is a pre-release checklist.

## 11. Phasing

### Milestone 1 — "Working poker HUD" (physical mode only)

- Engine: phases, betting, blinds rotation, side pots.
- Networking: mDNS + WS + host-authoritative sync.
- Screens: Home, Host Setup, Join, Lobby, Table (physical layout), HandSummary.
- Stats: device-local profile, lifetime hands + chips won.
- Disconnect handling: pause-and-wait.
- **Ship criterion**: 4 friends can play a full night of Texas Hold'em using only the app for chips/pot/blinds/dealer.

### Milestone 2 — "Tracked mode"

- Card selector UX (suit → rank, auto-exclusion).
- Hand evaluator.
- Tracked-mode phase branch; dealer inserts flop/turn/river; players insert hole cards at showdown.
- Showdown auto-resolution incl. split pots.
- **Ship criterion**: dealer never has to declare the winner manually in a tracked-mode game.

### Milestone 3 — "Virtual deck"

- Shuffle on host; per-player hole-card patch filtering.
- Dealing animations.
- No-deck mode in host setup.
- **Ship criterion**: 4 friends can play a full night with no physical deck at all.

### Milestone 4 — "Polish & launch"

- App icon, splash, store screenshots.
- EAS submission (App Store + Play Store).
- Onboarding tutorial.
- Stats screen polish.
- Copy / empty states / accessibility audit.

### Post-launch fast-follows (not in v1)

Omaha, hotspot-fallback networking, host migration, configurable disconnect policy, tournament blind timer, one-time unlock monetization.

## 12. Open Items (for implementation planning)

- Exact WS-on-TCP library choice — `react-native-tcp-socket` + hand-rolled WS framing vs. a prebuilt wrapper. Needs spike.
- Hand evaluator choice — `pokersolver` (JS) vs. a vetted custom 7-card evaluator. Needs benchmark.
- Haptic library — `expo-haptics` vs. `react-native-haptic-feedback`. Probably `expo-haptics` for portability.
- Chip-pile animation component — build custom with Reanimated 3, or lean on Moti.

These will be resolved during the writing-plans step.
