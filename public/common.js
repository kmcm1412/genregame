// Shared helpers for the student and host pages.
const ICON = {
  "Fiction": "fiction", "Nonfiction": "nonfiction",
  "Realistic Fiction": "realistic", "Historical Fiction": "historical", "Fantasy": "fantasy",
  "Science Fiction": "scifi", "Mystery": "mystery", "Traditional Tale": "traditional",
  "Informational Text": "informational", "Biography": "biography", "Autobiography": "autobiography",
  "Narrative Nonfiction": "narrative", "Opinion": "opinion", "How-To": "howto",
};
// A shape for each color so a color-blind student can still match the board.
const SHAPES = [
  '<svg class="shape" viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="#fff" stroke="#1E2A44" stroke-width="3"/></svg>',
  '<svg class="shape" viewBox="0 0 30 30"><polygon points="15,3 28,27 2,27" fill="#fff" stroke="#1E2A44" stroke-width="3" stroke-linejoin="round"/></svg>',
  '<svg class="shape" viewBox="0 0 30 30"><rect x="4" y="4" width="22" height="22" rx="3" fill="#fff" stroke="#1E2A44" stroke-width="3"/></svg>',
  '<svg class="shape" viewBox="0 0 30 30"><polygon points="15,2 18.5,11 28,11.5 20.5,17.5 23,27 15,21.5 7,27 9.5,17.5 2,11.5 11.5,11" fill="#fff" stroke="#1E2A44" stroke-width="2.5" stroke-linejoin="round"/></svg>',
];
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (id) => document.getElementById(id);

function choiceHTML(label, i, extra = "") {
  const ic = ICON[label];
  return `<button class="choice c${i} ${extra}" data-i="${i}">${SHAPES[i]}${ic ? `<span class="ic"><img src="/icons/${ic}.png" alt=""></span>` : ""}<span class="lbl">${esc(label)}</span></button>`;
}

async function api(path, body) {
  const opt = body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" };
  const r = await fetch(`/api/${path}`, opt);
  let data = {};
  try { data = await r.json(); } catch {}
  if (!r.ok) { const e = new Error(data.error || `Error ${r.status}`); e.status = r.status; throw e; }
  return data;
}

function say(text) {
  try {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9;
    speechSynthesis.speak(u);
  } catch {}
}
