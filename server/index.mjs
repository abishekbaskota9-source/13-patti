import { createServer } from "node:http";
import { randomUUID, randomInt } from "node:crypto";
import { WebSocketServer, WebSocket } from "ws";

const PORT = Number(process.env.PORT || 8080);
const MAX_QUEUE = 1000;
const queue = [];
const matches = new Map();
const clients = new Map();

const suits = ["clubs", "diamonds", "hearts", "spades"];
const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
const rankValue = rank => ranks.indexOf(rank);
const send = (ws, payload) => {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
};
const broadcast = (match, payload) => match.players.forEach(p => send(p.ws, payload));
const shuffledDeck = () => {
  const deck = suits.flatMap(suit => ranks.map(rank => ({ suit, rank })));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};
const publicPlayers = match => match.players.map((p, seat) => ({
  playerId: p.id, name: p.name, seat, connected: p.ws.readyState === WebSocket.OPEN,
  tricksWon: match.tricksWon[p.id] || 0, bid: match.bids[p.id] ?? null
}));
const privateState = (match, playerId) => ({
  type: "gameState", matchId: match.id, phase: match.phase,
  players: publicPlayers(match), hand: match.hands[playerId] || [],
  turnPlayerId: match.turnPlayerId, leadSuit: match.plays[0]?.card.suit || null,
  currentTrick: match.plays.map(p => ({ playerId: p.playerId, card: p.card })),
  bids: match.bids, trickNumber: match.trickNumber,
  scores: match.scores
});
const sendStates = match => match.players.forEach(p => send(p.ws, privateState(match, p.id)));
const removeFromQueue = ws => {
  const i = queue.findIndex(p => p.ws === ws);
  if (i >= 0) queue.splice(i, 1);
};

function startMatch(players) {
  const id = randomUUID();
  const deck = shuffledDeck();
  const hands = Object.fromEntries(players.map((p, seat) => [p.id, deck.slice(seat * 13, (seat + 1) * 13)]));
  const match = {
    id, players, hands, phase: "bidding", bids: {}, plays: [], tricksWon: {},
    trickNumber: 1, turnPlayerId: players[0].id, scores: Object.fromEntries(players.map(p => [p.id, 0]))
  };
  matches.set(id, match);
  players.forEach((p, seat) => {
    clients.set(p.ws, { playerId: p.id, matchId: id });
    send(p.ws, { type: "matchFound", matchId: id, playerId: p.id, seat, playerCount: 4, message: "Four real players connected. Match started." });
  });
  sendStates(match);
}

function enterQueue(ws, name) {
  removeFromQueue(ws);
  const player = { id: randomUUID(), name: String(name || "Player").slice(0, 20), ws, joinedAt: Date.now() };
  clients.set(ws, { playerId: player.id, matchId: null });
  if (queue.length >= MAX_QUEUE) return send(ws, { type: "error", code: "QUEUE_FULL", message: "Queue is full. Try again shortly." });
  queue.push(player);
  send(ws, { type: "queueJoined", position: queue.length, waitingFor: 4 - (queue.length % 4 || 4) });
  while (queue.length >= 4) startMatch(queue.splice(0, 4));
}

function bid(match, playerId, amount) {
  if (match.phase !== "bidding" || match.turnPlayerId !== playerId || match.bids[playerId] !== undefined) return;
  if (!Number.isInteger(amount) || amount < 1 || amount > 13) return;
  match.bids[playerId] = amount;
  if (Object.keys(match.bids).length === 4) {
    match.phase = "playing";
    match.turnPlayerId = match.players[0].id;
  } else {
    const next = match.players.find(p => match.bids[p.id] === undefined);
    if (next) match.turnPlayerId = next.id;
  }
  sendStates(match);
}

function play(match, playerId, card) {
  if (match.phase !== "playing" || match.turnPlayerId !== playerId || match.plays.some(p => p.playerId === playerId)) return;
  const hand = match.hands[playerId] || [];
  const index = hand.findIndex(c => c.suit === card?.suit && c.rank === card?.rank);
  if (index < 0) return;
  const leadSuit = match.plays[0]?.card.suit || null;
  const following = leadSuit ? hand.filter(c => c.suit === leadSuit) : hand;
  if (leadSuit && following.length && card.suit !== leadSuit) {
    const player = match.players.find(p => p.id === playerId);
    send(player.ws, { type: "error", code: "MUST_FOLLOW_SUIT", message: "You must follow the led suit when possible." });
    return;
  }
  const [played] = hand.splice(index, 1);
  match.plays.push({ playerId, card: played });
  if (match.plays.length < 4) {
    const seat = match.players.findIndex(p => p.id === playerId);
    match.turnPlayerId = match.players[(seat + 1) % 4].id;
    sendStates(match);
    return;
  }
  const lead = match.plays[0].card.suit;
  const trumps = match.plays.filter(p => p.card.suit === "spades");
  const eligible = trumps.length ? trumps : match.plays.filter(p => p.card.suit === lead);
  const winner = eligible.reduce((a, b) => rankValue(b.card.rank) > rankValue(a.card.rank) ? b : a);
  match.tricksWon[winner.playerId] = (match.tricksWon[winner.playerId] || 0) + 1;
  const winnerSeat = match.players.findIndex(p => p.id === winner.playerId);
  match.plays = [];
  match.trickNumber += 1;
  if (match.trickNumber > 13) {
    match.phase = "complete";
    for (const p of match.players) {
      const bidValue = match.bids[p.id] || 0;
      const won = match.tricksWon[p.id] || 0;
      match.scores[p.id] += won >= bidValue ? bidValue + (won - bidValue) * 0.1 : -bidValue;
    }
    broadcast(match, { type: "matchComplete", scores: match.scores, tricksWon: match.tricksWon });
  } else {
    match.turnPlayerId = match.players[winnerSeat].id;
  }
  sendStates(match);
}

const server = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true, service: "13-patti-realtime", queueSize: queue.length, activeMatches: matches.size }));
  }
  res.writeHead(404);
  res.end("Not found");
});
const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 16 * 1024 });

wss.on("connection", ws => {
  send(ws, { type: "connected", message: "Connected to 13 Patti matchmaking server." });
  ws.on("message", raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return send(ws, { type: "error", code: "BAD_JSON", message: "Invalid message." }); }
    const client = clients.get(ws);
    if (msg.type === "findMatch") return enterQueue(ws, msg.name);
    if (msg.type === "leaveQueue") {
      removeFromQueue(ws);
      clients.delete(ws);
      return send(ws, { type: "queueLeft" });
    }
    if (!client?.matchId) return send(ws, { type: "error", code: "NOT_IN_MATCH", message: "Join matchmaking first." });
    const match = matches.get(client.matchId);
    if (!match || match.phase === "complete") return send(ws, { type: "error", code: "MATCH_ENDED", message: "This match has ended." });
    if (msg.type === "bid") bid(match, client.playerId, msg.amount);
    else if (msg.type === "playCard") play(match, client.playerId, msg.card);
    else send(ws, { type: "error", code: "UNKNOWN_ACTION", message: "Unsupported action." });
  });
  ws.on("close", () => {
    removeFromQueue(ws);
    const client = clients.get(ws);
    clients.delete(ws);
    if (!client?.matchId) return;
    const match = matches.get(client.matchId);
    if (match) {
      broadcast(match, { type: "playerDisconnected", playerId: client.playerId, message: "A player disconnected. Reconnect is not enabled in this prototype." });
    }
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`13 Patti realtime server listening on ${PORT}`);
});
