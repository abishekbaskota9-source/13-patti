# Architecture

## Runtime topology

```
Web / Android / iOS client
        |
        | HTTPS + WebSocket
        v
Authoritative Node.js game server
        |
        +---- PostgreSQL (accounts, rooms, matches, virtual ledger)
        |
        +---- Presence / matchmaking queue
```

## Matchmaking lifecycle

1. An authenticated player requests a public match and selects Free Play or virtual-coin Challenge.
2. The server places the player in a queue keyed by mode and compatible rules.
3. The server reserves a seat only once; reconnects reattach to the existing seat.
4. A room starts only after four distinct human player IDs are present and ready.
5. The server shuffles and deals cards, validates bids and card plays, resolves tricks, and calculates scores.
6. The server persists the match result and virtual-coin ledger entries transactionally.
7. A disconnected player has a bounded reconnect window. The seat remains reserved during that window.

## Security and integrity

- The server owns the deck, shuffle, hands, turn order, legal-move validation, and scoring.
- Clients receive only the cards and state visible to that player.
- Never trust client-submitted balances, scores, card ownership, or turn state.
- Use cryptographically secure randomness on the server.
- Rate-limit queue joins and gameplay actions.
- Use idempotency keys for match completion and wallet ledger writes.
- Store passwords only as strong salted hashes; prefer a maintained authentication provider.
- Secrets belong in deployment environment variables, never in Git.

## Data model (initial proposal)

- users: id, display_name, created_at
- player_sessions: id, user_id, connected_at, last_seen_at
- matchmaking_queue: user_id, mode, queued_at
- rooms: id, mode, status, created_at, started_at, finished_at
- room_seats: room_id, seat_no, user_id, connection_state
- matches: id, room_id, rules_version, result_json, completed_at
- virtual_wallets: user_id, balance
- virtual_ledger: id, user_id, match_id, delta, reason, created_at

Balances must be derived or reconciled from immutable ledger entries. This wallet is virtual-only.

## Free-tier deployment caveats

A free database does not provide unlimited storage, uptime, connections, or backups. A free serverless host may not support long-lived WebSocket sessions. Choose a host that explicitly supports persistent WebSockets, then test reconnects, concurrent rooms, cold starts, and service sleep behavior before public launch.
