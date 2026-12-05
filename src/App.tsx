import { useEffect, useRef, useState } from "react";
import { Users, Crown, Wifi, ShieldCheck, Spade, Coins, Plus, DoorOpen, Radio, Play, LogOut } from "lucide-react";

type Mode = "free" | "challenge";
type Card = { suit: string; rank: string };
type Player = { playerId: string; name: string; seat: number; connected: boolean; tricksWon: number; bid: number | null };
type GameState = { type: string; matchId: string; phase: string; players: Player[]; hand: Card[]; turnPlayerId: string; currentTrick: {playerId:string;card:Card}[]; trickNumber: number; scores: Record<string,number>; bids: Record<string,number> };

const DEFAULT_WS = import.meta.env.VITE_WS_URL || "";
const suitMark: Record<string,string> = {spades:"♠",hearts:"♥",diamonds:"♦",clubs:"♣"};

export default function App() {
  const socket = useRef<WebSocket | null>(null);
  const [mode, setMode] = useState<Mode>("free");
  const [status, setStatus] = useState("Connect to the multiplayer server to find real players.");
  const [serverUrl, setServerUrl] = useState(DEFAULT_WS);
  const [name, setName] = useState("Player");
  const [roomCode, setRoomCode] = useState("");
  const [connected, setConnected] = useState(false);
  const [queued, setQueued] = useState(false);
  const [playerId, setPlayerId] = useState("");
  const [game, setGame] = useState<GameState | null>(null);
  const [seat, setSeat] = useState(-1);
  const [bidValue, setBidValue] = useState(3);

  useEffect(() => () => socket.current?.close(), []);

  function connectAndQueue() {
    if (socket.current && socket.current.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({type:"findMatch",name}));
      setQueued(true);
      setStatus("Searching for three other real players…");
      return;
    }
    if (!serverUrl.trim()) {
      setStatus("Multiplayer server URL is not configured yet. Deploy the server and enter its wss:// URL.");
      return;
    }
    try {
      const ws = new WebSocket(serverUrl.trim());
      socket.current = ws;
      ws.onopen = () => {
        setConnected(true);
        setQueued(true);
        setStatus("Connected. Waiting for three other real players…");
        ws.send(JSON.stringify({type:"findMatch",name}));
      };
      ws.onmessage = event => {
        let msg: any;
        try { msg = JSON.parse(event.data); } catch { return; }
        if (msg.type === "connected") setStatus(msg.message);
        if (msg.type === "queueJoined") setStatus("Queue joined. " + msg.waitingFor + " more real player(s) needed.");
        if (msg.type === "matchFound") {
          setPlayerId(msg.playerId);
          setSeat(msg.seat);
          setQueued(false);
          setStatus("Four real players found. Your match has started.");
        }
        if (msg.type === "gameState") setGame(msg as GameState);
        if (msg.type === "playerDisconnected") setStatus(msg.message);
        if (msg.type === "matchComplete") setStatus("Match complete. Scores updated for this session.");
        if (msg.type === "queueLeft") { setQueued(false); setStatus("You left the matchmaking queue."); }
        if (msg.type === "error") setStatus(msg.message || "A server error occurred.");
      };
      ws.onerror = () => setStatus("Could not connect to the multiplayer server. Check the URL and server status.");
      ws.onclose = () => { setConnected(false); setQueued(false); setStatus("Disconnected from multiplayer server."); };
    } catch {
      setStatus("Invalid WebSocket URL. Use wss://your-server-host/ws.");
    }
  }

  function sendAction(payload: object) {
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(payload));
    else setStatus("Not connected to the game server.");
  }

  function leaveQueue() {
    sendAction({type:"leaveQueue"});
    socket.current?.close();
    socket.current = null;
    setConnected(false);
    setQueued(false);
  }

  function createRoom() {
    setStatus("Private-room mode is planned next. Public four-player matchmaking is being connected first.");
  }

  function joinRoom() {
    if (!roomCode.trim()) setStatus("Enter a room code first.");
    else setStatus("Private-room mode is not enabled in this multiplayer server yet.");
  }

  const myTurn = Boolean(game && game.turnPlayerId === playerId);
  const sortHand = (hand: Card[]) => [...hand].sort((a,b) => ["clubs","diamonds","hearts","spades"].indexOf(a.suit)-["clubs","diamonds","hearts","spades"].indexOf(b.suit) || ["2","3","4","5","6","7","8","9","10","J","Q","K","A"].indexOf(a.rank)-["2","3","4","5","6","7","8","9","10","J","Q","K","A"].indexOf(b.rank));

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="13 Patti home">
          <span className="brand-mark"><Spade size={22} fill="currentColor" /></span>
          <span><strong>13 PATTI</strong><small>ONLINE CARD CLUB</small></span>
        </a>
        <div className="online-pill"><span className={connected ? "pulse" : "pulse offline"} /> {connected ? "SERVER CONNECTED" : "SERVER NOT CONNECTED"}</div>
      </header>

      <section className="hero">
        <div className="eyebrow"><Crown size={14} /> THE TABLE IS YOURS</div>
        <h1>Four players.<br /><em>One table.</em></h1>
        <p>Join a table with real players. Play your hand, read the table, and make every move count.</p>
        <div className="hero-stats">
          <div><strong>4</strong><span>PLAYERS / TABLE</span></div>
          <div><strong>13</strong><span>CARDS EACH</span></div>
          <div><strong>LIVE</strong><span>REAL PLAYERS ONLY</span></div>
        </div>
      </section>

      <section className="play-card">
        <div className="section-heading">
          <div><span className="eyebrow">START PLAYING</span><h2>Choose your table</h2></div>
          <span className="virtual-tag"><ShieldCheck size={13} /> VIRTUAL COINS ONLY</span>
        </div>
        <label className="field-label">Your player name</label>
        <input className="wide-input" value={name} onChange={e=>setName(e.target.value.slice(0,20))} placeholder="Enter display name" />
        <label className="field-label">Multiplayer server WebSocket URL</label>
        <input className="wide-input" value={serverUrl} onChange={e=>setServerUrl(e.target.value)} placeholder="wss://your-server.onrender.com/ws" />
        <div className="mode-switch" role="group" aria-label="Game mode">
          <button className={mode === "free" ? "mode active" : "mode"} onClick={() => setMode("free")}><Spade size={17} /> Free Play <small>Practice & play</small></button>
          <button className={mode === "challenge" ? "mode active" : "mode"} onClick={() => setMode("challenge")}><Crown size={17} /> Challenge <small>100 virtual coins</small></button>
        </div>
        {!game && <button className="primary-btn" onClick={connectAndQueue}><Users size={19} /> {queued ? "SEARCHING FOR PLAYERS…" : "FIND 3 REAL PLAYERS"}</button>}
        {queued && <button className="secondary-btn cancel-queue" onClick={leaveQueue}><LogOut size={16}/> Leave queue</button>}
        <p className="queue-note">You + 3 real players · No bots presented as humans</p>
        <div className="divider"><span>OR PLAY WITH FRIENDS</span></div>
        <div className="room-actions">
          <button className="secondary-btn" onClick={createRoom}><Plus size={17} /> Create private room</button>
          <div className="join-row">
            <input value={roomCode} onChange={e => setRoomCode(e.target.value)} placeholder="Enter room code" aria-label="Room code" />
            <button className="secondary-btn join-btn" onClick={joinRoom}><DoorOpen size={17} /> Join</button>
          </div>
        </div>
        <div className="status-box" role="status"><Wifi size={16} /><span>{status}</span></div>
      </section>

      {game && <section className="play-card game-card">
        <div className="section-heading"><div><span className="eyebrow"><Radio size={13}/> LIVE MATCH</span><h2>Table #{game.matchId.slice(0,6)}</h2></div><span className="virtual-tag">SEAT {seat+1} / 4</span></div>
        <div className="players-grid">{game.players.map(p=><div className={p.playerId===playerId?"player-chip me":"player-chip"} key={p.playerId}><strong>{p.name}{p.playerId===playerId?" (YOU)":""}</strong><small>{p.connected?"ONLINE":"OFFLINE"} · {p.tricksWon} tricks · Bid {p.bid ?? "—"}</small></div>)}</div>
        <div className="game-status"><strong>{game.phase==="bidding"?"Place your bid":game.phase==="playing"?(myTurn?"Your turn — play a card":"Waiting for opponent"):"Match complete"}</strong><span>Trick {Math.min(game.trickNumber,13)} / 13</span></div>
        {game.phase==="bidding" && <div className="bid-controls"><select value={bidValue} onChange={e=>setBidValue(Number(e.target.value))}>{Array.from({length:13},(_,i)=><option key={i+1} value={i+1}>{i+1} tricks</option>)}</select><button className="primary-btn" onClick={()=>sendAction({type:"bid",amount:bidValue})}>SUBMIT BID</button></div>}
        <div className="trick-area"><span className="field-label">CURRENT TRICK</span><div className="trick-cards">{game.currentTrick.map((p,i)=><div className="playing-card" key={i}><strong>{p.card.rank}</strong><span className={p.card.suit==="hearts"||p.card.suit==="diamonds"?"red-suit":""}>{suitMark[p.card.suit]}</span><small>{game.players.find(x=>x.playerId===p.playerId)?.name}</small></div>)}</div></div>
        <div className="hand-area"><span className="field-label">YOUR HAND · {game.hand.length} CARDS</span><div className="hand-cards">{sortHand(game.hand).map((card,i)=><button disabled={!myTurn || game.phase!=="playing"} className={"playing-card hand-card "+(card.suit==="hearts"||card.suit==="diamonds"?"red-suit":"")} key={i} onClick={()=>sendAction({type:"playCard",card})}><strong>{card.rank}</strong><span>{suitMark[card.suit]}</span></button>)}</div></div>
        <button className="secondary-btn cancel-queue" onClick={leaveQueue}>Disconnect from match</button>
      </section>}

      {!game && <section className="table-preview">
        <div className="table-title"><h2>Live table preview</h2><span>4 SEATS</span></div>
        <div className="table-ring">
          <div className="seat seat-top"><div className="avatar">?</div><span>Waiting for player</span></div>
          <div className="seat seat-left"><div className="avatar">?</div><span>Waiting for player</span></div>
          <div className="seat seat-right"><div className="avatar">?</div><span>Waiting for player</span></div>
          <div className="seat seat-bottom"><div className="avatar you">YOU</div><span>Your seat</span></div>
          <div className="table-center"><Spade size={28} fill="currentColor" /><strong>13 PATTI</strong><small>TABLE PREVIEW</small></div>
        </div>
        <p className="preview-note">Seats become real players only after four clients are matched by the server.</p>
      </section>}
      <footer><span>13 PATTI · ONLINE CARD CLUB</span><span><Coins size={13} /> VIRTUAL PLAY · NO CASHOUT</span></footer>
    </main>
  );
}