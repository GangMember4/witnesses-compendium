import {
  WITNESSES,
  NET_NODES,
  NET_EDGES,
  PRIMARY_EDGES,
  HUB_SLOT,
  padSlot,
  edgeKey,
} from "./data.js";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const body = document.body;
const loader = document.getElementById("loader");
const net = document.getElementById("net");
const nodesRoot = document.getElementById("nodes");
const edgesSvg = document.getElementById("edges");
const hashesRoot = document.getElementById("hashes");
const quiltRoot = document.getElementById("quilt");
const popover = document.getElementById("popover");
const pauseBtn = document.getElementById("pause");

const bySlot = new Map(WITNESSES.map((w) => [w.slot, w]));
const nodeBySlot = new Map();
let paused = reduced;
let hoverSlot = null;
let pinnedSlot = null;
let packets = [];
let hideTimer = 0;

if (reduced) body.classList.add("paused", "no-motion");

function hideLoader() {
  loader.classList.add("is-gone");
  loader.setAttribute("aria-hidden", "true");
  setTimeout(() => loader.remove(), 800);
}

const start = performance.now();
window.addEventListener("load", () => {
  const wait = Math.max(0, 2200 - (performance.now() - start));
  setTimeout(hideLoader, reduced ? 400 : wait);
});
setTimeout(hideLoader, 3600);

function spawnParticles() {
  for (let i = 0; i < 22; i++) {
    const el = document.createElement("span");
    el.className = "sq";
    el.style.left = `${Math.random() * 100}%`;
    el.style.top = `${80 + Math.random() * 40}%`;
    el.style.animationDelay = `${Math.random() * 11}s`;
    el.style.animationDuration = `${9 + Math.random() * 8}s`;
    el.style.width = el.style.height = `${2 + (i % 3)}px`;
    net.appendChild(el);
  }
}

function sizeFor(node, stageW) {
  if (node.hub) return Math.min(280, Math.max(168, stageW * 0.195));
  const base = Math.min(118, stageW * 0.085);
  return Math.max(22, base * node.s * 2.15);
}

function placed(node, stageW, stageH) {
  if (node.hub) return node;
  const hx = 0.5 * stageW;
  const hy = 0.322 * stageH;
  const px = (node.x / 100) * stageW;
  const py = (node.y / 100) * stageH;
  const dx = px - hx;
  const dy = py - hy;
  const dist = Math.hypot(dx, dy) || 1;
  const nodeR = sizeFor(node, stageW) / 2;
  const hubR = sizeFor({ hub: true }, stageW) / 2;
  const min = hubR + nodeR + 16;
  let x = px;
  let y = py;
  if (dist < min) {
    const s = min / dist;
    x = hx + dx * s;
    y = hy + dy * s;
  }
  if (y > hy && Math.abs(x - hx) < hubR + 36) {
    const floor = hy + hubR + nodeR + 28;
    if (y < floor) {
      y = hy - (hubR + nodeR + 20);
      if (y < 40) {
        y = floor;
        x = x < hx ? hx - hubR - nodeR - 24 : hx + hubR + nodeR + 24;
      }
    }
  }
  if (y < stageH * 0.1 && x > stageW * 0.3 && x < stageW * 0.7) {
    y = stageH * 0.12;
  }
  const copyTop = stageH * 0.58;
  if (y > copyTop && x > stageW * 0.28 && x < stageW * 0.72) {
    y = copyTop;
    x = x < hx ? Math.min(x, stageW * 0.26) : Math.max(x, stageW * 0.74);
  }
  return { ...node, x: (x / stageW) * 100, y: (y / stageH) * 100 };
}

function renderNodes() {
  const rect = net.getBoundingClientRect();
  nodesRoot.replaceChildren();
  nodeBySlot.clear();

  for (const raw of NET_NODES) {
    const n = placed(raw, rect.width, rect.height);
    const w = bySlot.get(n.slot);
    const btn = document.createElement("button");
    const px = sizeFor(n, rect.width);
    btn.className = `node${n.hub ? " hub" : ""}${n.s < 0.15 ? " far" : ""}${
      w.revealed ? "" : " unrevealed"
    }`;
    btn.style.width = btn.style.height = `${px}px`;
    btn.style.left = `${n.x}%`;
    btn.style.top = `${n.y}%`;
    btn.style.setProperty("--o", String(0.28 + n.s * 1.35));
    btn.style.setProperty("--amp", `${2 + n.s * 8}px`);
    btn.style.setProperty("--dur", `${5 + (n.slot % 7) * 0.55}s`);
    btn.style.setProperty("--delay", `${(n.slot % 5) * -0.6}s`);
    btn.style.setProperty("--fy", `${((n.slot % 3) - 1) * 2}px`);
    btn.dataset.slot = String(n.slot);
    btn.setAttribute("aria-label", `${padSlot(n.slot)} ${w.name}`);
    const img = document.createElement("img");
    img.className = "pixel";
    img.src = w.src;
    img.alt = "";
    img.width = 64;
    img.height = 64;
    img.draggable = false;
    btn.appendChild(img);
    bindHover(btn, n.slot, "net");
    nodesRoot.appendChild(btn);
    nodeBySlot.set(n.slot, { el: btn, n, w });
  }

  separateNodes(rect.width, rect.height);
  placeCaption();
}

function separateNodes(stageW, stageH) {
  const items = [...nodeBySlot.values()].filter((r) => !r.n.hub);
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];
      const ax = (a.n.x / 100) * stageW;
      const ay = (a.n.y / 100) * stageH;
      const bx = (b.n.x / 100) * stageW;
      const by = (b.n.y / 100) * stageH;
      const dx = bx - ax;
      const dy = by - ay;
      const dist = Math.hypot(dx, dy) || 0.01;
      const min =
        sizeFor(a.n, stageW) / 2 + sizeFor(b.n, stageW) / 2 + 8;
      if (dist >= min) continue;
      const push = (min - dist) / 2;
      const nx = dx / dist;
      const ny = dy / dist;
      const a2x = ax - nx * push;
      const a2y = ay - ny * push;
      const b2x = bx + nx * push;
      const b2y = by + ny * push;
      a.n.x = (a2x / stageW) * 100;
      a.n.y = (a2y / stageH) * 100;
      b.n.x = (b2x / stageW) * 100;
      b.n.y = (b2y / stageH) * 100;
      a.el.style.left = `${a.n.x}%`;
      a.el.style.top = `${a.n.y}%`;
      b.el.style.left = `${b.n.x}%`;
      b.el.style.top = `${b.n.y}%`;
    }
  }
}

function placeCaption() {
  const hub = nodeBySlot.get(HUB_SLOT);
  const cap = document.querySelector(".hub-caption");
  if (!hub || !cap) return;
  net.appendChild(cap);
  const hr = hub.el.getBoundingClientRect();
  const nr = net.getBoundingClientRect();
  cap.style.left = `${((hr.left + hr.width / 2 - nr.left) / nr.width) * 100}%`;
  cap.style.top = `${((hr.bottom - nr.top + 14) / nr.height) * 100}%`;
}

function point(slot) {
  const rec = nodeBySlot.get(slot);
  if (!rec) return null;
  return { x: rec.n.x, y: rec.n.y, slot };
}

function uniqueEdges() {
  const seen = new Set();
  const out = [];
  const add = (a, b) => {
    if (a === b) return;
    const k = edgeKey(a, b);
    if (seen.has(k)) return;
    if (!nodeBySlot.has(a) || !nodeBySlot.has(b)) return;
    seen.add(k);
    out.push([a, b, PRIMARY_EDGES.has(k)]);
  };
  for (const [a, b] of NET_EDGES) add(a, b);

  const list = NET_NODES.filter((n) => !n.hub);
  for (const n of list) {
    const nearest = list
      .filter((o) => o.slot !== n.slot)
      .map((o) => ({
        o,
        d: (o.x - n.x) ** 2 + (o.y - n.y) ** 2,
      }))
      .sort((a, b) => a.d - b.d)
      .slice(0, n.s > 0.22 ? 2 : 1);
    for (const { o } of nearest) add(n.slot, o.slot);
  }
  return out;
}

function renderEdges() {
  const edges = uniqueEdges();
  const ns = "http://www.w3.org/2000/svg";
  edgesSvg.replaceChildren();
  hashesRoot.replaceChildren();
  packets = [];

  for (const [a, b, primary] of edges) {
    const pa = point(a);
    const pb = point(b);
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", `${pa.x}%`);
    line.setAttribute("y1", `${pa.y}%`);
    line.setAttribute("x2", `${pb.x}%`);
    line.setAttribute("y2", `${pb.y}%`);
    line.dataset.a = String(a);
    line.dataset.b = String(b);
    if (primary) line.classList.add("primary");
    edgesSvg.appendChild(line);

    if (primary) {
      const hash = document.createElement("span");
      hash.className = "hash";
      hash.style.left = `${(pa.x + pb.x) / 2}%`;
      hash.style.top = `${(pa.y + pb.y) / 2}%`;
      hashesRoot.appendChild(hash);

      const pkt = document.createElementNS(ns, "rect");
      pkt.setAttribute("width", "4");
      pkt.setAttribute("height", "4");
      pkt.classList.add("packet");
      edgesSvg.appendChild(pkt);
      packets.push({
        el: pkt,
        a: pa,
        b: pb,
        t: Math.random(),
        speed: 0.08 + Math.random() * 0.12,
      });
    }
  }
}

function renderQuilt() {
  quiltRoot.replaceChildren();
  for (const w of WITNESSES) {
    const btn = document.createElement("button");
    btn.dataset.slot = String(w.slot);
    if (!w.revealed) btn.classList.add("unrevealed");
    btn.id = `tile-${padSlot(w.slot)}`;
    btn.setAttribute("aria-label", `${padSlot(w.slot)} ${w.name}`);
    const img = document.createElement("img");
    img.className = "pixel";
    img.src = w.src;
    img.alt = "";
    img.width = 64;
    img.height = 64;
    img.draggable = false;
    btn.appendChild(img);
    bindHover(btn, w.slot, "quilt");
    quiltRoot.appendChild(btn);
  }
}

function popoverHTML(w) {
  return `
    <div class="popover-head">
      <img class="pixel" src="${w.src}" alt="" width="36" height="36" />
      <div>
        <strong>${w.name}</strong>
        <span>Specialization</span>
      </div>
    </div>
    <dl class="popover-rows">
      <div><dt>Role</dt><dd>${w.role}</dd></div>
      <div><dt>Slot</dt><dd>${padSlot(w.slot)}</dd></div>
      <div><dt>Edition</dt><dd>1 / 1</dd></div>
      <div><dt>Status</dt><dd>${w.revealed ? "Observed" : "Not yet observed"}</dd></div>
    </dl>
    <a class="popover-link" href="#tile-${padSlot(w.slot)}">View in the 100 <span>→</span></a>
  `;
}

function placePopover(anchor, w) {
  popover.innerHTML = popoverHTML(w);
  popover.classList.add("is-on");
  popover.setAttribute("aria-hidden", "false");
  const link = popover.querySelector(".popover-link");
  link.addEventListener("click", (e) => {
    e.preventDefault();
    showQuilt(w.slot);
  });

  const r = anchor.getBoundingClientRect();
  const pr = popover.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = r.right + 14;
  let top = r.top + r.height / 2 - 70;
  if (left + 300 > vw - 16) left = r.left - 306;
  if (left < 12) left = 12;
  if (top + 200 > vh - 16) top = vh - 220;
  if (top < 80) top = 80;
  popover.style.left = `${left}px`;
  popover.style.top = `${top}px`;
}

function setHot(slot) {
  document.querySelectorAll(".is-hot").forEach((el) => el.classList.remove("is-hot"));
  document.querySelectorAll(`button[data-slot="${slot}"]`).forEach((el) => el.classList.add("is-hot"));
  edgesSvg.querySelectorAll("line").forEach((line) => {
    const hot =
      line.dataset.a === String(slot) || line.dataset.b === String(slot);
    line.classList.toggle("is-hot", hot);
  });
}

function openFrom(el, slot) {
  const w = bySlot.get(slot);
  hoverSlot = slot;
  setHot(slot);
  placePopover(el, w);
}

function scheduleClose() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (pinnedSlot) return;
    hoverSlot = null;
    popover.classList.remove("is-on");
    popover.setAttribute("aria-hidden", "true");
    document.querySelectorAll(".is-hot").forEach((el) => el.classList.remove("is-hot"));
    edgesSvg.querySelectorAll("line").forEach((l) => l.classList.remove("is-hot"));
  }, 160);
}

function bindHover(el, slot, origin) {
  el.addEventListener("pointerenter", () => {
    clearTimeout(hideTimer);
    pinnedSlot = null;
    openFrom(el, slot);
  });
  el.addEventListener("pointerleave", () => {
    if (origin === "net" || origin === "quilt") scheduleClose();
  });
  el.addEventListener("click", (e) => {
    e.preventDefault();
    pinnedSlot = slot;
    openFrom(el, slot);
  });
  el.addEventListener("focus", () => openFrom(el, slot));
}

popover.addEventListener("pointerenter", () => clearTimeout(hideTimer));
popover.addEventListener("pointerleave", scheduleClose);

function showQuilt(slot) {
  pinnedSlot = null;
  document.getElementById("the-100").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  const tile = quiltRoot.querySelector(`[data-slot="${slot}"]`);
  if (tile) {
    setTimeout(() => {
      pinnedSlot = slot;
      openFrom(tile, slot);
    }, 420);
  }
}

pauseBtn.addEventListener("click", () => {
  paused = !paused;
  body.classList.toggle("paused", paused);
  pauseBtn.setAttribute("aria-pressed", String(paused));
  pauseBtn.textContent = paused ? "Play motion" : "Pause motion";
});

const navLinks = [...document.querySelectorAll("[data-nav]")];
const sections = [
  ["observe", document.getElementById("observe")],
  ["the-100", document.getElementById("the-100")],
  ["about", document.getElementById("about")],
];

const spy = new IntersectionObserver(
  (entries) => {
    const vis = entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!vis) return;
    const id = vis.target.id === "mechanics" ? "about" : vis.target.id;
    navLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === id));
  },
  { rootMargin: "-40% 0px -45% 0px", threshold: [0.1, 0.4] }
);
sections.forEach(([, el]) => spy.observe(el));
spy.observe(document.getElementById("mechanics"));

let last = performance.now();
function tick(now) {
  if (!paused) {
    const dt = Math.min(0.05, (now - last) / 1000);
    const stage = net.getBoundingClientRect();
    for (const p of packets) {
      p.t = (p.t + p.speed * dt) % 1;
      const x = (p.a.x + (p.b.x - p.a.x) * p.t) * 0.01 * stage.width - 2;
      const y = (p.a.y + (p.b.y - p.a.y) * p.t) * 0.01 * stage.height - 2;
      p.el.setAttribute("x", String(x));
      p.el.setAttribute("y", String(y));
    }
  }
  last = now;
  requestAnimationFrame(tick);
}

function build() {
  renderNodes();
  renderEdges();
  renderQuilt();
}

build();
spawnParticles();
requestAnimationFrame(tick);

let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    renderNodes();
    renderEdges();
  }, 120);
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    pinnedSlot = null;
    scheduleClose();
  }
});

document.addEventListener("pointerdown", (e) => {
  const onEye = e.target.closest(".node, .quilt button, .popover");
  if (onEye) return;
  pinnedSlot = null;
  scheduleClose();
});

window.addEventListener(
  "scroll",
  () => {
    if (!hoverSlot && !pinnedSlot) return;
    pinnedSlot = null;
    scheduleClose();
  },
  { passive: true }
);
