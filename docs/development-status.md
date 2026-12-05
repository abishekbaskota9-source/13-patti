# Development status

Last updated: 2026-12-06

## Implemented in source

- React + TypeScript + Vite project scaffold.
- Responsive black-and-gold lobby interface.
- Free Play and Challenge mode selection UI.
- Public matchmaking entry point with an honest not-connected state.
- Private room create/join UI placeholders.
- Four-seat table preview that does not impersonate connected players.
- Pure TypeScript card helpers: deck creation, shuffle, four-hand deal, bid validation, follow-suit validation, trick winner, and round scoring.
- Capacitor configuration for Android and iOS packaging.

## Not implemented / not verified

- Live authentication and player accounts.
- Public matchmaking queue and authoritative WebSocket server.
- Persistent room state, reconnect, chat, and presence.
- PostgreSQL connection and migrations.
- Virtual wallet ledger.
- Automated unit or integration tests.
- Successful production web deployment.
- Android APK build and iOS/TestFlight build.

## Release gate

Do not announce the game as online-playable until four separate authenticated human clients can join a public queue, receive server-dealt private hands, play a full match, reconnect after a network interruption, and receive persisted results. Do not claim mobile builds exist until the artifacts are generated and installed on real devices.
