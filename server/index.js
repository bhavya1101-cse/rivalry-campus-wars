// RIVALRY real-time server: live 1v1 duel rooms, real squads, online presence.
// In-memory state (fine for the hackathon; a database would replace this in production).
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
app.use(cors());
app.get("/", (req, res) => res.json({ ok: true, app: "RIVALRY server", online: online.size, rooms: rooms.size, squads: squads.size }));

const http = createServer(app);
const io = new Server(http, { cors: { origin: "*" } });

const rooms = new Map(); // code -> room
const squads = new Map(); // code -> squad
const online = new Map(); // socket.id -> { playerId, squad }

const POTS = [1000, 2000, 5000, 10000];
const GAMES = ["reaction", "memory", "logic", "chaos", "vault"];
const makeCode = (n = 5) => {
  let c;
  do c = Math.random().toString(36).slice(2, 2 + n).toUpperCase();
  while (rooms.has(c) || squads.has(c) || c.length < n);
  return c;
};
const clean = (p = {}) => ({
  id: String(p.id || "").slice(0, 40),
  tag: String(p.tag || "Player").slice(0, 16),
  avatar: String(p.avatar || "🦊").slice(0, 4),
  college: String(p.college || "BVRIT").slice(0, 8),
});

// ---------- Duel rooms ----------
function roomView(r) {
  return {
    code: r.code, host: r.host, game: r.game, pot: r.pot, state: r.state, seed: r.seed, startAt: r.startAt,
    players: [...r.players.values()].map(({ socketId, ...p }) => p),
    result: r.result,
  };
}
const pushRoom = (r) => io.to("room:" + r.code).emit("room:state", roomView(r));

function settle(r, forfeitBy = null) {
  const ps = [...r.players.values()];
  let winner = null;
  if (forfeitBy) winner = ps.find((p) => p.id !== forfeitBy)?.id || null;
  else if (ps.length === 2) {
    const [a, b] = ps;
    winner = a.final === b.final ? (a.finishedAt <= b.finishedAt ? a.id : b.id) : a.final > b.final ? a.id : b.id;
  }
  r.state = "done";
  r.result = { winner, scores: Object.fromEntries(ps.map((p) => [p.id, p.final ?? 0])), forfeit: !!forfeitBy };
  pushRoom(r);
}

function leaveRoom(socket) {
  const code = socket.data.room;
  if (!code) return;
  const r = rooms.get(code);
  socket.leave("room:" + code);
  socket.data.room = null;
  if (!r) return;
  const me = [...r.players.values()].find((p) => p.socketId === socket.id);
  if (me) r.players.delete(me.id);
  if (r.players.size === 0) return rooms.delete(code);
  if (r.state === "playing" && me) settle(r, me.id);
  else {
    if (me && r.host === me.id) r.host = [...r.players.values()][0].id;
    if (r.state !== "done") r.state = "lobby";
    r.players.forEach((p) => (p.ready = false));
    pushRoom(r);
  }
}

// ---------- Squads ----------
function squadView(s) {
  const onlineIds = new Set([...online.values()].map((o) => o.playerId));
  return {
    code: s.code, name: s.name, college: s.college, createdAt: s.createdAt,
    members: [...s.members.values()].map((m) => ({ ...m, online: onlineIds.has(m.id) })).sort((a, b) => b.energy - a.energy),
  };
}
const pushSquad = (s) => io.to("squad:" + s.code).emit("squad:state", squadView(s));

io.on("connection", (socket) => {
  online.set(socket.id, { playerId: null });
  const broadcastOnline = () => io.emit("presence", { online: online.size });
  broadcastOnline();

  socket.on("hello", ({ player, squadCode }) => {
    const p = clean(player);
    socket.data.player = p;
    online.set(socket.id, { playerId: p.id });
    if (squadCode && squads.has(squadCode)) {
      socket.join("squad:" + squadCode);
      pushSquad(squads.get(squadCode));
    }
  });

  // --- rooms ---
  socket.on("room:create", ({ player }, ack) => {
    leaveRoom(socket);
    const p = clean(player);
    const code = makeCode(5);
    const r = { code, host: p.id, game: "reaction", pot: 1000, state: "lobby", seed: null, startAt: null, result: null, players: new Map() };
    r.players.set(p.id, { ...p, socketId: socket.id, ready: false, live: 0, final: null });
    rooms.set(code, r);
    socket.join("room:" + code);
    socket.data.room = code;
    ack?.({ ok: true, code });
    pushRoom(r);
  });

  socket.on("room:join", ({ code, player }, ack) => {
    const r = rooms.get(String(code || "").toUpperCase());
    if (!r) return ack?.({ ok: false, error: "Room not found. Ask your friend for a fresh link." });
    const p = clean(player);
    if (!r.players.has(p.id) && r.players.size >= 2) return ack?.({ ok: false, error: "This room already has 2 players." });
    if (socket.data.room !== r.code) leaveRoom(socket);
    r.players.set(p.id, { ...p, socketId: socket.id, ready: false, live: 0, final: null });
    socket.join("room:" + r.code);
    socket.data.room = r.code;
    ack?.({ ok: true, code: r.code });
    pushRoom(r);
  });

  socket.on("room:config", ({ game, pot }) => {
    const r = rooms.get(socket.data.room);
    if (!r || r.state !== "lobby" || r.host !== socket.data.player?.id) return;
    if (GAMES.includes(game)) r.game = game;
    if (POTS.includes(pot)) r.pot = pot;
    r.players.forEach((p) => (p.ready = false));
    pushRoom(r);
  });

  socket.on("room:ready", ({ ready }) => {
    const r = rooms.get(socket.data.room);
    const me = r && r.players.get(socket.data.player?.id);
    if (!me || r.state !== "lobby") return;
    me.ready = !!ready;
    if (r.players.size === 2 && [...r.players.values()].every((p) => p.ready)) {
      r.state = "playing";
      r.seed = Math.random().toString(36).slice(2, 8);
      r.startAt = Date.now() + 4000;
      r.result = null;
      r.players.forEach((p) => {
        p.live = 0;
        p.final = null;
        p.finishedAt = null;
      });
    }
    pushRoom(r);
  });

  socket.on("room:score", ({ score }) => {
    const r = rooms.get(socket.data.room);
    const me = r && r.players.get(socket.data.player?.id);
    if (!me || r.state !== "playing") return;
    me.live = Math.max(0, Math.min(5000, Number(score) || 0));
    socket.to("room:" + r.code).emit("room:live", { id: me.id, score: me.live });
  });

  socket.on("room:finish", ({ score, flagged }) => {
    const r = rooms.get(socket.data.room);
    const me = r && r.players.get(socket.data.player?.id);
    if (!me || r.state !== "playing" || me.final !== null) return;
    if (flagged) return settle(r, me.id); // FairPlay flag = forfeit
    me.final = Math.max(0, Math.min(5000, Number(score) || 0));
    me.finishedAt = Date.now();
    if ([...r.players.values()].every((p) => p.final !== null)) settle(r);
    else pushRoom(r);
  });

  socket.on("room:rematch", () => {
    const r = rooms.get(socket.data.room);
    if (!r || r.state !== "done") return;
    r.state = "lobby";
    r.result = null;
    r.players.forEach((p) => (p.ready = false));
    pushRoom(r);
  });

  socket.on("room:leave", () => leaveRoom(socket));

  // --- squads ---
  socket.on("squad:create", ({ name, player }, ack) => {
    const p = clean(player);
    const code = makeCode(5);
    const s = { code, name: String(name || "Squad").slice(0, 20), college: p.college, createdAt: Date.now(), members: new Map() };
    s.members.set(p.id, { ...p, energy: 0, leader: true });
    squads.set(code, s);
    socket.join("squad:" + code);
    ack?.({ ok: true, squad: squadView(s) });
    pushSquad(s);
  });

  // `restore` lets a member re-create a squad after a server restart
  socket.on("squad:join", ({ code, player, restore }, ack) => {
    code = String(code || "").toUpperCase();
    const p = clean(player);
    let s = squads.get(code);
    if (!s && restore) {
      s = { code, name: String(restore.name || "Squad").slice(0, 20), college: p.college, createdAt: Date.now(), members: new Map() };
      (restore.members || []).forEach((m) => s.members.set(m.id, { ...clean(m), energy: Number(m.energy) || 0, leader: !!m.leader }));
      squads.set(code, s);
    }
    if (!s) return ack?.({ ok: false, error: "Squad not found. Check the code." });
    if (!s.members.has(p.id) && s.members.size >= 5) return ack?.({ ok: false, error: "Squad is full (5/5)." });
    const prev = s.members.get(p.id);
    s.members.set(p.id, { ...p, energy: prev?.energy || 0, leader: prev?.leader || false });
    socket.join("squad:" + code);
    ack?.({ ok: true, squad: squadView(s) });
    pushSquad(s);
  });

  socket.on("squad:energy", ({ code, amount }) => {
    const s = squads.get(code);
    const m = s && s.members.get(socket.data.player?.id);
    if (!m) return;
    m.energy += Math.max(0, Math.min(5000, Number(amount) || 0));
    pushSquad(s);
  });

  socket.on("squad:rally", ({ code, text }) => {
    const s = squads.get(code);
    if (!s || !s.members.has(socket.data.player?.id)) return;
    socket.to("squad:" + code).emit("squad:rally", { from: socket.data.player.tag, text: String(text || "").slice(0, 120) });
  });

  socket.on("squad:leave", ({ code }) => {
    const s = squads.get(code);
    if (!s) return;
    s.members.delete(socket.data.player?.id);
    socket.leave("squad:" + code);
    if (s.members.size === 0) squads.delete(code);
    else pushSquad(s);
  });

  socket.on("disconnect", () => {
    leaveRoom(socket);
    online.delete(socket.id);
    broadcastOnline();
    for (const s of squads.values()) if (s.members.has(socket.data.player?.id)) pushSquad(s);
  });
});

const PORT = process.env.PORT || 4000;
http.listen(PORT, () => console.log("RIVALRY server on :" + PORT));
