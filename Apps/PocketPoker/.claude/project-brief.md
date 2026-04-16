# Project Brief — PocketPoker

**Created:** 2026-04-16
**Template:** tabs-app

## Purpose

A mobile HUD / assistant for real-life home poker games that replaces every piece of equipment besides the cards themselves: chips, dealer button, small-blind / big-blind badges, and the pot. Every player runs the app on their phone, joins a local game over Wi-Fi (no server), and the app handles chip tracking, blinds rotation, bet actions, pot management, and (optionally) card tracking and auto-winner resolution. Priority is fast game flow and a clean, visually pleasing layout.

## Target Audience

Home poker players — small groups of 2 to 8 friends playing Texas Hold'em at someone's kitchen table. Tech-comfortable enough to install an app and join a shared Wi-Fi, but not looking for a casino or online-poker experience. Appreciates a well-designed tool that lets them focus on the game, not the bookkeeping.

## Platform

iOS **and** Android, both at launch. Built with React Native + Expo so a single codebase targets both.

## Core Features

- **Three play modes**: (1) Physical — cards dealt IRL, app tracks chips/pot/rotation; (2) Virtual — app deals cards digitally, no physical deck needed; (3) Tracked — physical deck, but dealer/players input the cards that are played so the app can auto-determine the winner.
- **Peer-to-peer LAN networking** via Bonjour/mDNS + WebSockets. No server, no internet required. Host-authoritative state sync.
- **Rotating dealer role** handles round actions (start hand, reveal flop/turn/river, declare winner in physical mode, up blinds/ante).
- **Suit-then-rank card selector** — four giant suit tiles, then 4×4 rank grid, with auto-exclusion of already-dealt cards.
- **Device-local player profile** — display name, avatar, lifetime stats (hands played, biggest pot, etc.). No accounts, no cloud.
- **Texas Hold'em No-Limit** only in v1. Configurable blinds, ante, starting stack, buy-ins.

## Constraints

- **No server ever.** Everything runs peer-to-peer on the LAN. No auth service, no database in the cloud, no ads SDKs phoning home.
- **Same-Wi-Fi is acceptable** for v1. Bluetooth / hotspot fallback is a post-launch fast-follow.
- **Pause-and-wait disconnect model.** Any disconnect pauses the hand; if the host drops, the game ends (completed hands are recorded to stats). No host migration in v1.
- **Max 8 players per table.**
- **Free, no ads, no IAP in v1.** Monetization decided post-launch.

## Style

**Clean modern dark with Balatro-style character.** Near-black backgrounds, high-contrast typography, vibrant suit colors, chunky rounded cards, satisfying micro-animations and haptic "thunks" on confirm. Full design system in the design doc.

## See Also

- [Design doc](../docs/plans/2026-04-16-pocketpoker-design.md) — full architecture, networking, state machine, screens, card selector, data flow, error handling, testing, phasing.
