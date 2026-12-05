import { useState } from "react";
import { Users, Crown, Wifi, ShieldCheck, Spade, Coins, Plus, DoorOpen } from "lucide-react";

type Mode = "free" | "challenge";

export default function App() {
  const [mode, setMode] = useState<Mode>("free");
  const [status, setStatus] = useState("Choose a mode, then join the public queue.");
  const [roomCode, setRoomCode] = useState("");

  function findMatch() {
    setStatus("Matchmaking server is not connected yet. No fake players will be shown. Please try again after server deployment.");
  }

  function createRoom() {
    setStatus("Private-room service is not connected yet. Room creation will be enabled after backend deployment.");
  }

  function joinRoom() {
    if (!roomCode.trim()) {
      setStatus("Enter a room code first.");
      return;
    }
    setStatus("Private-room service is not connected yet. The room code has not been submitted.");
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="13 Patti home">
          <span className="brand-mark"><Spade size={22} fill="currentColor" /></span>
          <span><strong>13 PATTI</strong><small>ONLINE CARD CLUB</small></span>
        </a>
        <div className="online-pill"><span className="pulse" /> NETWORK READY</div>
      </header>

      <section className="hero">
        <div className="eyebrow"><Crown size={14} /> THE TABLE IS YOURS</div>
        <h1>Four players.<br /><em>One table.</em></h1>
        <p>Join a table with real players. Play your hand, read the table, and make every move count.</p>
        <div className="hero-stats">
          <div><strong>4</strong><span>PLAYERS / TABLE</span></div>
          <div><strong>13</strong><span>CARDS EACH</span></div>
          <div><strong>24/7</strong><span>QUEUE GOAL</span></div>
        </div>
      </section>

      <section className="play-card">
        <div className="section-heading">
          <div><span className="eyebrow">START PLAYING</span><h2>Choose your table</h2></div>
          <span className="virtual-tag"><ShieldCheck size={13} /> VIRTUAL COINS ONLY</span>
        </div>

        <div className="mode-switch" role="group" aria-label="Game mode">
          <button className={mode === "free" ? "mode active" : "mode"} onClick={() => setMode("free")}>
            <Spade size={17} /> Free Play <small>Practice & play</small>
          </button>
          <button className={mode === "challenge" ? "mode active" : "mode"} onClick={() => setMode("challenge")}>
            <Crown size={17} /> Challenge <small>100 virtual coins</small>
          </button>
        </div>

        <button className="primary-btn" onClick={findMatch}><Users size={19} /> FIND 3 PLAYERS</button>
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

      <section className="table-preview">
        <div className="table-title"><h2>Live table preview</h2><span>4 SEATS</span></div>
        <div className="table-ring">
          <div className="seat seat-top"><div className="avatar">?</div><span>Waiting for player</span></div>
          <div className="seat seat-left"><div className="avatar">?</div><span>Waiting for player</span></div>
          <div className="seat seat-right"><div className="avatar">?</div><span>Waiting for player</span></div>
          <div className="seat seat-bottom"><div className="avatar you">YOU</div><span>Your seat</span></div>
          <div className="table-center"><Spade size={28} fill="currentColor" /><strong>13 PATTI</strong><small>TABLE PREVIEW</small></div>
        </div>
        <p className="preview-note">Preview only — no live players are connected in this build yet.</p>
      </section>

      <footer><span>13 PATTI · ONLINE CARD CLUB</span><span><Coins size={13} /> VIRTUAL PLAY · NO CASHOUT</span></footer>
    </main>
  );
}