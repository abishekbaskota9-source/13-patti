# Multiplayer WebSocket protocol

Connect to `wss://<server-host>/ws`.

Client messages:
- `{"type":"findMatch","name":"Player"}` — enter public queue.
- `{"type":"leaveQueue"}` — leave while waiting.
- `{"type":"bid","amount":3}` — submit a 1–13 bid during bidding.
- `{"type":"playCard","card":{"suit":"spades","rank":"A"}}` — play a card on your turn.

Server events:
- `connected`, `queueJoined`, `queueLeft`, `matchFound`, `gameState`, `playerDisconnected`, `matchComplete`, `error`.

The server only forms a match when four WebSocket clients are queued. It does not create bot seats. Hands are dealt by the server and only the recipient receives their own hand in gameState.

Prototype limitations: the queue and matches are in process memory, so a server restart clears them; reconnect/rejoin, persistent accounts, durable scores, rate limiting, and database-backed queue coordination are not yet implemented. Do not use for cash wagering or real-money balances.
