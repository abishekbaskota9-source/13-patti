# 13 Patti

**Premium black-and-gold, four-player online trick-taking card game.**

This repository contains the first playable multiplayer prototype source: a React + TypeScript web client and a Node.js WebSocket server. The current rules implement a 13-card, four-seat Spades-trump trick-taking game (Call Break-style rules).

## Current implementation

- Responsive mobile-first web lobby and live match UI.
- WebSocket public matchmaking: starts a table only after four connected human clients join.
- Server-side shuffle and private 13-card hand dealing.
- Server-authoritative bidding, turn order, follow-suit validation, trick winner and round score.
- Four-client integration test in GitHub Actions.
- Render Blueprint for the static web frontend and realtime Node service.
- Capacitor configuration for future Android/iOS packaging.

## Deploy preview

Use the [Render Blueprint deploy flow](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Fabishekbaskota9-source%2F13-patti) and authorize access to this GitHub repository. The Blueprint creates:
- `13-patti-web` — static frontend.
- `13-patti-realtime` — WebSocket matchmaking/game server.

The free Render web service can sleep after 15 minutes without traffic and may take about a minute to wake. The prototype keeps queues and matches in process memory; restarts clear active sessions.

## Local development

Frontend:
```bash
npm install
npm run dev
```

Realtime server:
```bash
cd server
npm install
npm start
```

Set `VITE_WS_URL=ws://localhost:8080/ws` when building the frontend locally.

## Validation

GitHub Actions runs frontend TypeScript checks, a production Vite build, and a four-client WebSocket matchmaking integration test.

## Not production-ready yet

The current prototype does not include durable player accounts, database-backed matchmaking, reconnect/rejoin, persistent match history, virtual-coin ledger, private-room service, rate limiting, anti-cheat review, load testing, or production monitoring. Do not use it for cash wagering, crypto deposits, withdrawals, or payouts. Challenge/coin economy remains a follow-up feature.

This is an active prototype, not a claim of a continuously available production service.
