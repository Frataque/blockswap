// Sample page shown inside the landing's browser frame.
// Uses the REAL blockswap components from ../src, bundled by landing/serve.mjs.
import { createRoot } from "react-dom/client";
import { Variants, Blockswap } from "../src/index.ts";

// Fresh start on every visit: the landing is a demo, not your project.
try {
  localStorage.removeItem("blockswap");
  localStorage.removeItem("blockswap-ui");
} catch {}

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const ICONS = {
  bolt: "M13 3 5 13h6l-1 8 8-10h-6l1-8Z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4",
  sync: "M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5",
};
const FEATURES = [
  ["bolt", "Instant capture", "Hit a shortcut, type, done. It saves as you go."],
  ["search", "Search that forgives", "Typos, half-words, dates: it still finds the note."],
  ["sync", "On every device", "Phone, laptop, tablet. Offline first, synced later."],
];

function App() {
  return (
    <div className="page">
      <nav className="nav">
        <span className="brand"><span className="dot" />Fieldnote</span>
        <span className="links"><span>Features</span><span>Pricing</span><span>Sign in</span></span>
      </nav>

      <header className="hero">
        <Variants
          enabled
          id="hero-title"
          label="Hero title"
          initial="v2"
          options={[
            { name: "v1", label: "V1", description: "Original headline", node: <h1 className="t1">The notes app for everyone.</h1> },
            { name: "v2", label: "V2", description: "Says the benefit", node: <h1 className="t2">Write it down before it’s gone.</h1> },
            { name: "v3", label: "V3", description: "Concrete, with a promise", node: <h1 className="t3">Capture in two seconds.<br /><em>Find it in one.</em></h1> },
          ]}
        />
        <p className="lede">A quiet place for the thoughts you have between meetings, on the bus, at 2 am.</p>
        <Variants
          enabled
          id="cta"
          label="Main button"
          initial="v2"
          options={[
            { name: "v1", label: "V1", description: "Generic call to action", node: <span className="btn ghost">Learn more</span> },
            { name: "v2", label: "V2", description: "Concrete action", node: <span className="btn solid">Start writing, it’s free</span> },
            { name: "v3", label: "V3", description: "Removes the friction", node: <span className="cta3"><span className="btn solid big">Start writing →</span><small>No account needed</small></span> },
          ]}
        />
      </header>

      <Variants
        enabled
        id="features"
        label="Features section"
        initial="v2"
        options={[
          {
            name: "v1",
            label: "V1",
            description: "Plain list",
            node: (
              <section className="f1">
                <h2>Features</h2>
                <ul>{FEATURES.map(([, t, d]) => <li key={t}><b>{t}.</b> {d}</li>)}</ul>
              </section>
            ),
          },
          {
            name: "v2",
            label: "V2",
            description: "Three cards with icons",
            node: (
              <section className="f2">
                {FEATURES.map(([i, t, d]) => (
                  <div className="card" key={t}><span className="ic"><Icon d={ICONS[i]} /></span><h3>{t}</h3><p>{d}</p></div>
                ))}
              </section>
            ),
          },
          {
            name: "v3",
            label: "V3",
            description: "One big product moment",
            node: (
              <section className="f3">
                <div className="note">
                  <span className="note-date">Tue 09:41</span>
                  <p>Idea for the talk: start with the <mark>failed demo</mark>, not the slides.</p>
                </div>
                <div className="f3-copy"><h2>Your 2 am idea, safe by 2:01.</h2><p>Instant capture, forgiving search, every device.</p></div>
              </section>
            ),
          },
        ]}
      />

      <footer className="foot">Sample page for the blockswap demo. Fieldnote is not a real product.</footer>
      <Blockswap enabled locale="en" />
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);

/* ------------------------------------------------------------------ */
/* Guided tour: a fake cursor drives the real panel with real DOM events. */

const wait = (ms, signal) =>
  new Promise((res, rej) => {
    const t = setTimeout(res, ms);
    signal.addEventListener("abort", () => { clearTimeout(t); rej(new Error("abort")); }, { once: true });
  });
const $ = (s) => document.querySelector(s);
const center = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const setSelect = (sel, value) => {
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
};

let cursor;
let pos = { x: 0, y: 0 };
let controller = null;

function ensureCursor() {
  if (cursor) return cursor;
  cursor = document.createElement("div");
  cursor.className = "tour-cursor";
  cursor.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3l14 7.5-6.2 1.7L10 19 5 3z" fill="#121316" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><span class="tour-ring"></span>';
  document.body.appendChild(cursor);
  return cursor;
}

async function moveTo(target, signal, { hover = false, dur = 720 } = {}) {
  const to = target.x !== undefined ? target : center(target);
  const from = { ...pos };
  const anim = cursor.animate(
    [{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: `translate(${to.x}px, ${to.y}px)` }],
    { duration: dur, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" },
  );
  if (hover) {
    // Real mousemove events along the path, so blockswap draws its dashed hover box.
    const t0 = performance.now();
    await new Promise((res) => {
      const step = (now) => {
        if (signal.aborted) return res();
        const k = Math.min(1, (now - t0) / dur);
        const x = from.x + (to.x - from.x) * k;
        const y = from.y + (to.y - from.y) * k;
        const el = document.elementFromPoint(x, y);
        if (el && !el.closest(".tour-cursor")) el.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, clientX: x, clientY: y }));
        k < 1 ? requestAnimationFrame(step) : res();
      };
      requestAnimationFrame(step);
    });
  }
  await anim.finished.catch(() => {});
  pos = to;
  if (signal.aborted) throw new Error("abort");
}

function press() {
  cursor.classList.remove("is-press");
  void cursor.offsetWidth;
  cursor.classList.add("is-press");
}

function post(type, extra = {}) {
  parent?.postMessage({ source: "bsw-demo", type, ...extra }, location.origin);
}

async function tour() {
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;
  ensureCursor();
  pos = { x: innerWidth * 0.55, y: innerHeight * 0.62 };
  cursor.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
  cursor.classList.add("is-on");
  post("tour", { state: "start" });
  try {
    scrollTo({ top: 0 });
    await wait(350, signal);
    // 1. open the panel
    const fab = $(".bsw-fab");
    if (fab.getAttribute("aria-expanded") !== "true") {
      await moveTo(fab, signal);
      press();
      fab.click();
      await wait(500, signal);
    }
    // 2. hover then select the headline
    const title = [...document.querySelectorAll("h1")].find((h) => h.getClientRects().length);
    await moveTo(title, signal, { hover: true, dur: 900 });
    await wait(450, signal);
    press();
    const c = center(title);
    title.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: c.x, clientY: c.y }));
    await wait(650, signal);
    // 3. switch that block to V3
    const blockSelect = $(".bsw-sel .bsw-select");
    if (blockSelect) {
      await moveTo(blockSelect, signal);
      press();
      await wait(250, signal);
      setSelect(blockSelect, "v3");
      await wait(1300, signal);
    }
    // 4. whole site to V1, then V3
    const site = $(".bsw-all .bsw-select");
    if (site) {
      await moveTo(site, signal);
      press();
      await wait(250, signal);
      setSelect(site, "v1");
      await wait(1500, signal);
      press();
      setSelect(site, "v3");
      await wait(1500, signal);
    }
    // 5. an element without versions: ready-made prompt
    const lede = $(".lede");
    await moveTo(lede, signal, { hover: true, dur: 800 });
    await wait(350, signal);
    press();
    const l = center(lede);
    lede.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: l.x, clientY: l.y }));
    await wait(1600, signal);
    const copy = $(".bsw-copy");
    if (copy) await moveTo(copy, signal, { dur: 600 });
    await wait(900, signal);
  } catch {
    /* interrupted by the visitor */
  } finally {
    cursor.classList.remove("is-on");
    post("tour", { state: "end" });
    controller = null;
  }
}

function readChoices() {
  try {
    return JSON.parse(localStorage.getItem("blockswap") ?? "{}");
  } catch {
    return {};
  }
}

const DEFAULTS = { "hero-title": "v2", cta: "v2", features: "v2" };

function publishState() {
  post("state", { choices: { ...DEFAULTS, ...readChoices() } });
}

// A real click or key from the visitor stops the tour immediately.
const stop = (e) => { if (e.isTrusted && controller) controller.abort(); };
window.addEventListener("pointerdown", stop, true);
window.addEventListener("keydown", stop, true);

window.addEventListener("blockswap-change", publishState);
window.addEventListener("storage", (e) => {
  if (e.key === "blockswap") publishState();
});

window.addEventListener("message", (e) => {
  if (e.origin !== location.origin || e.data?.source !== "bsw-landing") return;
  if (e.data.type === "tour") tour();
  if (e.data.type === "stop") controller?.abort();
  if (e.data.type === "site" && typeof e.data.version === "string") {
    controller?.abort();
    const next = {
      "hero-title": e.data.version,
      cta: e.data.version,
      features: e.data.version,
    };
    localStorage.setItem("blockswap", JSON.stringify(next));
    window.dispatchEvent(new Event("blockswap-change"));
  }
});

// Tell the landing when the panel opens or closes (it hides its hint).
new MutationObserver(() => {
  const fab = $(".bsw-fab");
  if (fab) post("panel", { open: fab.getAttribute("aria-expanded") === "true" });
}).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
publishState();
post("ready");
