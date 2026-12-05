# 13 Patti

A mobile-first, real-time multiplayer card game project.

## Product goals

- Public matchmaking for four real human players.
- Private rooms with room codes.
- Free Play and virtual-coin Challenge modes.
- Reconnect support and clear connection/player status.
- Shared game experience across web, Android, and iOS.
- Premium black-and-gold interface.

## Current development status

This repository is the new source-code home. This initial project setup is not yet a completed or production-ready game.

## Planned stack

- React + TypeScript + Vite for the client.
- Capacitor for Android and iOS packaging.
- Node.js + TypeScript + WebSocket server for authoritative multiplayer.
- PostgreSQL for durable accounts, rooms, match records, and virtual-coin ledger.
- GitHub Actions for checks and build automation.

Free-tier hosting and database services have quotas and may sleep or restrict persistent connections. Deployment must be load-tested before claiming reliable 24/7 matchmaking.

## Fair-play and wallet boundary

The initial release uses virtual coins only. No cryptocurrency deposits, withdrawals, cash prizes, or real-money wagering are included. Any future real-money functionality requires appropriate legal authorization and compliant payment-provider approval.

## Development principles

1. Server-authoritative card dealing, turns, and scoring.
2. Never represent bots as human players.
3. Do not start a public match until four real players are seated, unless the user explicitly selects a clearly labelled bot practice mode.
4. Validate every action on the server.
5. Keep secrets in environment variables; never commit credentials.

## Planned milestones

- [ ] Scaffold client and server
- [ ] Implement and test game rules
- [ ] Implement public matchmaking and private rooms
- [ ] Add reconnect and player presence
- [ ] Add virtual wallet and match history
- [ ] Add automated tests and CI
- [ ] Deploy web version and verify multiplayer
- [ ] Build Android APK
- [ ] Build iOS app and prepare TestFlight distribution

Local setup instructions will be added with the application scaffold.
