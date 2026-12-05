export const SUITS = ["clubs", "diamonds", "hearts", "spades"] as const;
export const RANKS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"] as const;

export type Suit = typeof SUITS[number];
export type Rank = typeof RANKS[number];
export type Card = { suit: Suit; rank: Rank };
export type Bid = { playerId: string; tricks: number };
export type PlayedCard = { playerId: string; card: Card };

const rankValue = (rank: Rank) => RANKS.indexOf(rank);

export function createDeck(): Card[] {
  return SUITS.flatMap(suit => RANKS.map(rank => ({ suit, rank })));
}

/** Fisher-Yates shuffle. Call on the trusted server, never in the browser for live matches. */
export function shuffleDeck<T>(items: T[], random: () => number = Math.random): T[] {
  const deck = [...items];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function dealFourHands(deck = shuffleDeck(createDeck())): Card[][] {
  if (deck.length !== 52) throw new Error("A standard deck must contain 52 cards.");
  return Array.from({ length: 4 }, (_, seat) =>
    deck.filter((_, index) => index % 4 === seat)
  );
}

export function validateBid(tricks: number): boolean {
  return Number.isInteger(tricks) && tricks >= 1 && tricks <= 13;
}

export function legalCards(hand: Card[], leadSuit: Suit | null): Card[] {
  if (!leadSuit) return hand;
  const following = hand.filter(card => card.suit === leadSuit);
  return following.length > 0 ? following : hand;
}

export function isLegalPlay(hand: Card[], card: Card, leadSuit: Suit | null): boolean {
  const held = hand.some(c => c.suit === card.suit && c.rank === card.rank);
  if (!held) return false;
  return legalCards(hand, leadSuit).some(c => c.suit === card.suit && c.rank === card.rank);
}

export function determineTrickWinner(plays: PlayedCard[], trump: Suit = "spades"): string {
  if (plays.length !== 4) throw new Error("A trick must contain exactly four plays.");
  const leadSuit = plays[0].card.suit;
  const trumpPlays = plays.filter(play => play.card.suit === trump);
  const eligible = trumpPlays.length > 0
    ? trumpPlays
    : plays.filter(play => play.card.suit === leadSuit);
  return eligible.reduce((best, current) =>
    rankValue(current.card.rank) > rankValue(best.card.rank) ? current : best
  ).playerId;
}

/** Standard Call Break scoring: bid points plus 0.1 per overtrick; failed bid loses bid points. */
export function scoreRound(bids: Bid[], tricksWon: Record<string, number>): Record<string, number> {
  return Object.fromEntries(bids.map(({ playerId, tricks }) => {
    const won = tricksWon[playerId] ?? 0;
    const score = won >= tricks ? tricks + (won - tricks) * 0.1 : -tricks;
    return [playerId, Number(score.toFixed(1))];
  }));
}
