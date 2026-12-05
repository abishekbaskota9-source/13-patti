import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomInt } from "node:crypto";
import WebSocket from "ws";
import assert from "node:assert/strict";

const port = randomInt(20000, 45000);
const child = spawn(process.execPath, ["index.mjs"], {
  cwd: new URL(".", import.meta.url),
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "pipe"]
});
let logs = "";
child.stdout.on("data", chunk => logs += chunk.toString());
child.stderr.on("data", chunk => logs += chunk.toString());

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function waitForServer() {
  for (let i = 0; i < 40; i++) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/health`);
      if (response.ok) return;
    } catch {}
    await wait(100);
  }
  throw new Error("Server did not become healthy: " + logs);
}
function nextMessage(ws, predicate, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      ws.off("message", onMessage);
      reject(new Error("Timed out waiting for WebSocket event"));
    }, timeout);
    const onMessage = raw => {
      const msg = JSON.parse(raw.toString());
      if (!predicate(msg)) return;
      clearTimeout(timer);
      ws.off("message", onMessage);
      resolve(msg);
    };
    ws.on("message", onMessage);
  });
}

const clients = [];
const matchWaiters = [];
const stateWaiters = [];
try {
  await waitForServer();
  for (let i = 0; i < 4; i++) {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    clients.push(ws);
    await once(ws, "open");
    matchWaiters.push(nextMessage(ws, msg => msg.type === "matchFound"));
    stateWaiters.push(nextMessage(ws, msg => msg.type === "gameState"));
    ws.send(JSON.stringify({ type: "findMatch", name: `TestPlayer${i + 1}` }));
  }
  const found = await Promise.all(matchWaiters);
  assert.equal(new Set(found.map(m => m.matchId)).size, 1, "all four players must share one match");
  assert.equal(new Set(found.map(m => m.playerId)).size, 4, "all four players must have unique identities");
  assert.equal(new Set(found.map(m => m.seat)).size, 4, "all four seats must be unique");

  const states = await Promise.all(stateWaiters);
  assert(states.every(s => s.hand.length === 13), "each player must receive exactly 13 cards");
  assert.equal(states[0].players.length, 4, "match state must contain four players");

  const seatZero = found.findIndex(m => m.seat === 0);
  const playerZero = found[seatZero];
  const bidWaiters = clients.map(ws => nextMessage(ws, msg => msg.type === "gameState" && msg.bids[playerZero.playerId] === 3));
  clients[seatZero].send(JSON.stringify({ type: "bid", amount: 3 }));
  const updatedStates = await Promise.all(bidWaiters);
  assert(updatedStates.every(s => s.bids[playerZero.playerId] === 3), "bid must sync to all four clients");

  const health = await fetch(`http://127.0.0.1:${port}/health`).then(r => r.json());
  assert.equal(health.ok, true);
  console.log("PASS: four distinct WebSocket clients matched; 13 cards dealt privately; bid synchronized.");
} finally {
  for (const ws of clients) ws.close();
  child.kill("SIGTERM");
}
