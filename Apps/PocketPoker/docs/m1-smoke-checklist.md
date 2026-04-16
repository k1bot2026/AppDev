# M1 Smoke Test Checklist

Manual cross-platform verification for Milestone 1.

| # | Scenario | iOS | Android | Notes |
|---|----------|-----|---------|-------|
| 1 | iOS Simulator hosts, Android Emulator joins via mDNS | ☐ | ☐ | |
| 2 | Android Emulator hosts, iOS Simulator joins | ☐ | ☐ | |
| 3 | 3-player hand: preflop → fold → winner by walkover | ☐ | ☐ | |
| 4 | 3-player hand: full showdown → dealer declares winner | ☐ | ☐ | |
| 5 | All-in with short stack → side pot → multi-winner declaration | ☐ | ☐ | |
| 6 | Pause-on-disconnect banner appears when one client force-closes | ☐ | ☐ | |
| 7 | Reconnect succeeds when that client re-opens | ☐ | ☐ | |
| 8 | Host disconnect → "Host lost" banner on all clients | ☐ | ☐ | |
| 9 | Background + foreground host app → game resumes cleanly | ☐ | ☐ | |
| 10 | Rotate device → UI stays in portrait (lock verified) | ☐ | ☐ | |
| 11 | Stats increment correctly after a won / lost hand | ☐ | ☐ | |
| 12 | Profile edit persists across app restart | ☐ | ☐ | |
| 13 | "Undo last hand" reverses the last winner declaration | ☐ | ☐ | |
| 14 | Two devices with identical display names → both joinable, distinguished by color | ☐ | ☐ | |
| 15 | Screen stays on during hosted game (keep-awake active) | ☐ | ☐ | |
