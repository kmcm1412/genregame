// Game logic for Genre Game (genregame.netlify.app).
// The store is passed in so this file can be tested without Netlify.
// Writers: only the host client writes g/<code>/state; each player writes only
// their own join key and their own answer keys. That avoids write races.
import { buildDeck as makeDeck, remember } from "./deck.mjs";
import { createHash, randomBytes, randomInt } from "node:crypto";

const MAX_PLAYERS = 40;
const GAME_TTL_MS = 18 * 60 * 60 * 1000; // a game code works for 18 hours
const COLORS = ["red", "blue", "gold", "green"];
const BLOCK_ANY = /(fuck|shit|bitch|cunt|nigg|faggot|slut|whore|porn|penis|vagina|pussy|boob)/i;
const BLOCK_WORD = /\b(ass|asshole|dick|cock|sex|sexy|poop|butt|damn|hell|crap|fart|pee|stupid|dumb|idiot|loser)\b/i;

const sha = (s) => createHash("sha256").update(String(s)).digest("hex");
const token = (n = 18) => randomBytes(n).toString("hex");
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
const err = (msg, status = 400) => json({ error: msg }, status);

function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Questions used lately, shared by every game on this site and by board mode,
// so the next game picks questions the class has not seen yet.
const RECENT_KEY = "recent";
async function getRecent(store) {
  const r = await getJSON(store, RECENT_KEY);
  return Array.isArray(r && r.ids) ? r.ids : [];
}
async function markUsed(store, ids) {
  const next = remember(await getRecent(store), ids);
  await store.setJSON(RECENT_KEY, { ids: next, at: Date.now() });
  return next;
}
export const buildDeck = (mode, per, recent = []) => makeDeck(mode, per, recent, () => randomInt(1 << 30) / (1 << 30));

export function cleanName(raw) {
  let n = String(raw || "")
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N} '\-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 12)
    .trim();
  if (!n) return { error: "Type your first name." };
  if (BLOCK_ANY.test(n.replace(/[^\p{L}]/gu, "")) || BLOCK_WORD.test(n)) return { error: "Please use your real first name." };
  return { name: n };
}

const K = {
  host: (c) => `g/${c}/host`,
  state: (c) => `g/${c}/state`,
  player: (c, p) => `g/${c}/p/${p}`,
  playerPrefix: (c) => `g/${c}/p/`,
  answer: (c, q, p) => `g/${c}/a/${q}/${p}`,
  answerPrefix: (c, q) => `g/${c}/a/${q}/`,
};

const validCode = (c) => /^\d{4}$/.test(String(c || ""));
const validId = (p) => /^[a-f0-9]{12,64}$/.test(String(p || ""));

async function getJSON(store, key) {
  return store.get(key, { type: "json", consistency: "strong" });
}

async function loadGame(store, code) {
  if (!validCode(code)) return null;
  const state = await getJSON(store, K.state(code));
  if (!state) return null;
  if (Date.now() - state.createdAt > GAME_TTL_MS) return null;
  return state;
}

async function hostCheck(store, code, hostToken) {
  if (!validCode(code) || !hostToken) return false;
  const h = await getJSON(store, K.host(code));
  return !!h && h.tokenHash === sha(hostToken);
}

// What a student's device may see. Never includes the answer before the reveal.
function playerView(s, pid) {
  const me = s.players[pid];
  const q = s.qi >= 0 && s.qi < s.deck.length ? s.deck[s.qi] : null;
  const v = {
    phase: s.phase,
    qi: s.qi,
    total: s.deck.length,
    timer: s.settings.timer,
    qStart: s.qStart || 0,
    now: Date.now(),
    kicked: (s.kicked || []).includes(pid),
    known: !!me,
    me: me ? { name: me.name, score: me.score, streak: me.streak, last: s.phase === "reveal" || s.phase === "end" ? me.last : null } : null,
    players: Object.keys(s.players).length,
  };
  if (q && (s.phase === "question" || s.phase === "reveal")) {
    v.round = q.r;
    v.text = q.t;
    v.choices = q.ch;
  }
  if (q && s.phase === "reveal") {
    v.answer = q.a;
    v.why = q.why;
  }
  if (me && (s.phase === "reveal" || s.phase === "end")) {
    const ranked = Object.values(s.players).sort((a, b) => b.score - a.score);
    v.rank = ranked.findIndex((p) => p === me) + 1;
  }
  if (s.phase === "end") v.top = leaderboard(s).slice(0, 5);
  return v;
}

function leaderboard(s) {
  return Object.entries(s.players)
    .map(([id, p]) => ({ id, name: p.name, score: p.score }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

function hostView(s, answered) {
  return {
    code: s.code,
    phase: s.phase,
    settings: s.settings,
    qi: s.qi,
    total: s.deck.length,
    q: s.qi >= 0 && s.qi < s.deck.length ? s.deck[s.qi] : null,
    qStart: s.qStart || 0,
    now: Date.now(),
    counts: s.counts || null,
    answered: answered ?? null,
    board: leaderboard(s),
  };
}

async function maybeCleanup(store) {
  if (Math.random() > 0.2) return;
  try {
    const { directories } = await store.list({ prefix: "g/", directories: true });
    let checked = 0;
    for (const dir of directories) {
      if (checked++ > 30) break;
      const code = dir.split("/")[1];
      const h = await getJSON(store, K.host(code));
      if (h && Date.now() - h.createdAt < GAME_TTL_MS) continue;
      const { blobs } = await store.list({ prefix: `g/${code}/` });
      for (const b of blobs) await store.delete(b.key);
    }
  } catch (e) {
    console.error("cleanup failed", e);
  }
}

// Pull new players into the roster (host only). Returns true if state changed.
async function syncPlayers(store, s) {
  const { blobs } = await store.list({ prefix: K.playerPrefix(s.code) });
  const kicked = new Set(s.kicked || []);
  const fresh = [];
  for (const b of blobs) {
    const pid = b.key.slice(K.playerPrefix(s.code).length);
    if (s.players[pid] || kicked.has(pid)) continue;
    const p = await getJSON(store, b.key);
    if (p) fresh.push([pid, p]);
  }
  // First to join keeps the plain name; a later "Mia" becomes "Mia 2".
  fresh.sort((a, b) => a[1].joinedAt - b[1].joinedAt);
  for (const [pid, p] of fresh) {
    if (Object.keys(s.players).length >= MAX_PLAYERS) break;
    const taken = new Set(Object.values(s.players).map((x) => x.name.toLowerCase()));
    let name = p.name, n = 2;
    while (taken.has(name.toLowerCase())) name = `${p.name} ${n++}`;
    s.players[pid] = { name, score: 0, streak: 0, last: null, joinedAt: p.joinedAt };
  }
  return fresh.length > 0;
}

async function countAnswers(store, s) {
  if (s.phase !== "question") return null;
  const { blobs } = await store.list({ prefix: K.answerPrefix(s.code, s.qi) });
  return blobs
    .map((b) => b.key.slice(K.answerPrefix(s.code, s.qi).length))
    .filter((pid) => s.players[pid]).length;
}

async function score(store, s) {
  const q = s.deck[s.qi];
  const counts = q.ch.map(() => 0);
  const limit = (s.settings.timer || 30) * 1000;
  for (const [pid, p] of Object.entries(s.players)) {
    const a = await getJSON(store, K.answer(s.code, s.qi, pid));
    if (!a) {
      p.last = { choice: null, correct: false, pts: 0 };
      p.streak = 0;
      continue;
    }
    counts[a.c] = (counts[a.c] || 0) + 1;
    const correct = a.c === q.a;
    let pts = 0;
    if (correct) {
      const speed = Math.max(0, Math.min(1, 1 - a.t / limit));
      pts = 100 + Math.round(50 * speed);
      p.streak = (p.streak || 0) + 1;
    } else p.streak = 0;
    p.score += pts;
    p.last = { choice: a.c, correct, pts };
  }
  s.counts = counts;
}

export async function handle(req, store, action) {
  const url = new URL(req.url);
  let body = {};
  if (req.method === "POST") {
    try { body = await req.json(); } catch { return err("Bad request"); }
  }

  // ---------- Host: make a new game ----------
  if (action === "create" && req.method === "POST") {
    const settings = {
      mode: ["r1", "r2", "both"].includes(body.mode) ? body.mode : "both",
      per: Math.max(3, Math.min(16, Number(body.per) || 8)),
      timer: [0, 20, 30, 45, 60].includes(Number(body.timer)) ? Number(body.timer) : 30,
    };
    const hostToken = token();
    for (let tries = 0; tries < 25; tries++) {
      const code = String(randomInt(1000, 10000));
      const existing = await getJSON(store, K.host(code));
      if (existing && Date.now() - existing.createdAt < GAME_TTL_MS) continue;
      if (existing) {
        const { blobs } = await store.list({ prefix: `g/${code}/` });
        for (const b of blobs) await store.delete(b.key);
      }
      const { modified } = await store.setJSON(K.host(code), { tokenHash: sha(hostToken), createdAt: Date.now() }, { onlyIfNew: true });
      if (modified === false) continue;
      const state = {
        code, createdAt: Date.now(), phase: "lobby", settings,
        deck: buildDeck(settings.mode, settings.per, await getRecent(store)), qi: -1, qStart: 0,
        players: {}, kicked: [], counts: null,
      };
      await store.setJSON(K.state(code), state);
      await maybeCleanup(store);
      return json({ code, hostToken });
    }
    return err("Could not make a game code. Try again.", 503);
  }

  // ---------- Board mode: share the list of questions used lately ----------
  if (action === "recent" && req.method === "GET") return json({ ids: await getRecent(store) });
  if (action === "used" && req.method === "POST") {
    const ids = Array.isArray(body.ids) ? body.ids.slice(0, 40).map(String) : [];
    return json({ ids: await markUsed(store, ids) });
  }

  // ---------- Student: join ----------
  if (action === "join" && req.method === "POST") {
    const code = String(body.code || "").trim();
    const s = await loadGame(store, code);
    if (!s) return err("No game with that code. Check the number on the board.", 404);
    if (s.phase === "end") return err("That game is over.", 410);
    if (Object.keys(s.players).length >= MAX_PLAYERS) return err("This game is full.", 409);
    const c = cleanName(body.name);
    if (c.error) return err(c.error);
    // A device that already joined can come back with its own id and key.
    if (validId(body.pid) && body.key) {
      const p = await getJSON(store, K.player(code, body.pid));
      if (p && p.keyHash === sha(body.key) && !(s.kicked || []).includes(body.pid)) {
        return json({ pid: body.pid, key: body.key, name: p.name });
      }
    }
    const pid = token(8);
    const key = token(12);
    await store.setJSON(K.player(code, pid), { name: c.name, keyHash: sha(key), joinedAt: Date.now() });
    return json({ pid, key, name: c.name });
  }

  // ---------- Student: poll ----------
  if (action === "state" && req.method === "GET") {
    const code = url.searchParams.get("code");
    const pid = url.searchParams.get("pid");
    const s = await loadGame(store, code);
    if (!s) return err("Game not found", 404);
    if (!validId(pid)) return err("Bad player", 400);
    return json(playerView(s, pid));
  }

  // ---------- Student: answer ----------
  if (action === "answer" && req.method === "POST") {
    const { code, pid, key, qi, choice } = body;
    if (!validId(pid) || !key) return err("Bad player");
    const s = await loadGame(store, code);
    if (!s) return err("Game not found", 404);
    const p = await getJSON(store, K.player(code, pid));
    if (!p || p.keyHash !== sha(key)) return err("Bad player", 403);
    if ((s.kicked || []).includes(pid)) return err("Removed", 403);
    if (s.phase !== "question" || Number(qi) !== s.qi) return err("Too late for that question", 409);
    const q = s.deck[s.qi];
    const c = Number(choice);
    if (!Number.isInteger(c) || c < 0 || c >= q.ch.length) return err("Bad choice");
    const t = Math.max(0, Date.now() - s.qStart);
    const { modified } = await store.setJSON(K.answer(code, s.qi, pid), { c, t }, { onlyIfNew: true });
    return json({ ok: true, locked: modified === false });
  }

  // ---------- Host: control and poll ----------
  if (action === "host" && req.method === "POST") {
    const { code, hostToken, op } = body;
    if (!(await hostCheck(store, code, hostToken))) return err("Not the host of this game", 403);
    const s = await getJSON(store, K.state(code));
    if (!s) return err("Game not found", 404);
    let changed = await syncPlayers(store, s);

    if (op === "poll") {
      // nothing extra
    } else if (op === "settings" && s.phase === "lobby") {
      const st = body.settings || {};
      if (["r1", "r2", "both"].includes(st.mode)) s.settings.mode = st.mode;
      if (st.per) s.settings.per = Math.max(3, Math.min(16, Number(st.per) || 8));
      if ([0, 20, 30, 45, 60].includes(Number(st.timer))) s.settings.timer = Number(st.timer);
      s.deck = buildDeck(s.settings.mode, s.settings.per, await getRecent(store));
      changed = true;
    } else if (op === "start" && s.phase === "lobby") {
      await markUsed(store, s.deck.map((q) => q.id));
      s.phase = "question"; s.qi = 0; s.qStart = Date.now(); s.counts = null;
      changed = true;
    } else if (op === "reveal" && s.phase === "question") {
      await score(store, s);
      s.phase = "reveal";
      changed = true;
    } else if (op === "next" && s.phase === "reveal") {
      if (s.qi + 1 >= s.deck.length) s.phase = "end";
      else { s.qi += 1; s.phase = "question"; s.qStart = Date.now(); s.counts = null; }
      changed = true;
    } else if (op === "end" && s.phase !== "end") {
      s.phase = "end";
      changed = true;
    } else if (op === "again" && s.phase === "end") {
      const old = await store.list({ prefix: `g/${code}/a/` });
      for (const b of old.blobs) await store.delete(b.key);
      s.deck = buildDeck(s.settings.mode, s.settings.per, await getRecent(store));
      s.phase = "lobby"; s.qi = -1; s.qStart = 0; s.counts = null;
      for (const p of Object.values(s.players)) { p.score = 0; p.streak = 0; p.last = null; }
      changed = true;
    } else if (op === "kick" && validId(body.pid)) {
      delete s.players[body.pid];
      s.kicked = [...new Set([...(s.kicked || []), body.pid])];
      await store.delete(K.player(code, body.pid));
      changed = true;
    } else if (op === "bonus" && validId(body.pid) && s.players[body.pid]) {
      s.players[body.pid].score += 50;
      changed = true;
    } else if (op !== "poll") {
      // A repeated tap (for example Reveal twice) is not an error.
    }

    if (changed) await store.setJSON(K.state(code), s);
    const answered = await countAnswers(store, s);
    return json(hostView(s, answered));
  }

  return err("Not found", 404);
}
