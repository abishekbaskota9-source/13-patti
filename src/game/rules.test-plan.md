# Game rules acceptance cases

These cases must pass before enabling public matchmaking:

- A standard deck contains 52 unique cards (13 ranks × 4 suits).
- Four dealt hands contain 13 cards each, with no duplicate cards and no missing cards.
- Every bid is an integer from 1 through 13.
- A player must play a card from the led suit when they hold one.
- A player may play any suit when they cannot follow suit.
- A spade wins against a non-spade lead.
- Within the winning suit, the highest rank wins.
- A trick contains exactly four plays.
- Meeting a bid scores the bid plus 0.1 per overtrick.
- Missing a bid scores negative the bid.

The pure rule functions are client-importable for display/testing, but live games must execute and validate all rules on the authoritative server.
