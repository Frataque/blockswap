"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react";
import { TEXTS, type Locale } from "./i18n";
import { CSS } from "./styles";

type Slot = {
  id: string;
  label: string;
  initial: string;
  options: { name: string; label: string; description: string }[];
};

/** Petit store sur localStorage : on s'y abonne comme à une source externe. */
function localStore(key: string, event: string) {
  return {
    subscribe(onChange: () => void) {
      window.addEventListener(event, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        window.removeEventListener(event, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    read: () => localStorage.getItem(key) ?? "{}",
    write(value: object) {
      localStorage.setItem(key, JSON.stringify(value));
      window.dispatchEvent(new Event(event));
    },
  };
}
const choicesStore = localStore("blockswap", "blockswap-change");
const uiStore = localStore("blockswap-ui", "blockswap-ui-change");

/** Position (distance aux bords droit et bas), verrou et visibilité de la pastille. */
type UiState = {
  right: number;
  bottom: number;
  locked: boolean;
  hidden: boolean;
};
const DEFAULT_UI: UiState = {
  right: 16,
  bottom: 16,
  locked: false,
  hidden: false,
};
const BUTTON_SIZE = 44;
const ACCENT = "#2f5bea";
const SLOTS = "[data-blockswap-slot]";

const clamp = (value: number, max: number) =>
  Math.min(Math.max(value, 0), Math.max(0, max));

function parse<T>(raw: string, fallback: T): T {
  try {
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

/** Lit les blocs présents dans la page (attributs data-blockswap-*). */
function scan(): Slot[] {
  const slots = new Map<string, Slot>();
  document.querySelectorAll<HTMLElement>(SLOTS).forEach((el) => {
    const id = el.dataset.blockswapSlot!;
    const slot = slots.get(id) ?? {
      id,
      label: el.dataset.blockswapLabel ?? id,
      initial: el.dataset.blockswapInitial ?? "",
      options: [],
    };
    slot.options.push({
      name: el.dataset.blockswapOption!,
      label: el.dataset.blockswapOptionLabel ?? el.dataset.blockswapOption!,
      description: el.dataset.blockswapOptionDescription ?? "",
    });
    slots.set(id, slot);
  });
  return [...slots.values()];
}

/** Affiche la version choisie (ou la version initiale) de chaque bloc. */
function apply(choices: Record<string, string>) {
  document.querySelectorAll<HTMLElement>(SLOTS).forEach((el) => {
    const wanted =
      choices[el.dataset.blockswapSlot!] ?? el.dataset.blockswapInitial;
    const hidden = el.dataset.blockswapOption !== wanted;
    el.hidden = hidden;
    el.style.display = hidden ? "none" : "contents";
  });
}

const visibleRoot = (id: string) =>
  [...document.querySelectorAll<HTMLElement>(SLOTS)].find(
    (e) => e.dataset.blockswapSlot === id && !e.hidden,
  )?.firstElementChild as HTMLElement | undefined;

/** Entoure le bloc au survol d'une ligne du menu. */
function highlight(id: string | null) {
  document.querySelectorAll<HTMLElement>(SLOTS).forEach((el) => {
    const first = el.firstElementChild as HTMLElement | null;
    if (!first) return;
    const on = id !== null && el.dataset.blockswapSlot === id && !el.hidden;
    first.style.outline = on ? `2px dashed ${ACCENT}` : "";
    first.style.outlineOffset = on ? "6px" : "";
  });
}

type Target = { el: HTMLElement; slotId: string | null; label: string };

/** Trouve ce qu'on sélectionne sous le curseur : un bloc à versions, sinon l'élément lui-même. */
function resolveTarget(node: EventTarget | null): Target | null {
  if (!(node instanceof HTMLElement)) return null;
  if (node.closest(".bsw-root")) return null;
  const wrapper = node.closest<HTMLElement>(SLOTS);
  if (wrapper) {
    const el = wrapper.firstElementChild as HTMLElement | null;
    if (el)
      return {
        el,
        slotId: wrapper.dataset.blockswapSlot!,
        label: wrapper.dataset.blockswapLabel ?? wrapper.dataset.blockswapSlot!,
      };
  }
  if (node === document.body || node === document.documentElement) return null;
  return { el: node, slotId: null, label: `<${node.tagName.toLowerCase()}>` };
}

const MEDIA = "iframe,embed,object,video";

/**
 * Cible sous le curseur. Pendant la sélection, les iframes/vidéos laissent passer la souris
 * (sinon elles avalent les événements) : on les retrouve alors par leur position, sauf si autre chose les recouvre.
 */
function targetAt(e: MouseEvent): Target | null {
  const hit = e.target;
  if (hit instanceof HTMLElement && !hit.closest(".bsw-root")) {
    const media = [...document.querySelectorAll<HTMLElement>(MEDIA)].find(
      (m) => {
        const r = m.getBoundingClientRect();
        return (
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom &&
          hit.contains(m)
        );
      },
    );
    if (media) return resolveTarget(media);
  }
  return resolveTarget(hit);
}

/** Chemin CSS court d'un élément (pour le décrire à l'IA). */
function cssPath(el: Element): string {
  const parts: string[] = [];
  for (
    let cur: Element | null = el;
    cur && cur !== document.body && parts.length < 4;
    cur = cur.parentElement
  ) {
    let part = cur.tagName.toLowerCase();
    if (cur.id) {
      parts.unshift(`${part}#${cur.id}`);
      break;
    }
    const same = cur.parentElement
      ? [...cur.parentElement.children].filter((c) => c.tagName === cur!.tagName)
      : [];
    if (same.length > 1) part += `:nth-of-type(${same.indexOf(cur) + 1})`;
    parts.unshift(part);
  }
  return parts.join(" > ");
}

const snippet = (el: Element) => {
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  return text.length > 60 ? `${text.slice(0, 60)}…` : text;
};

export type BlockswapProps = {
  /** Outil actif ? Par défaut : seulement hors production. */
  enabled?: boolean;
  /** Langue du menu. */
  locale?: Locale;
  /**
   * Boutons « toute la page » : chaque entrée met tous les blocs qui ont cette version
   * sur cette version. Par défaut : les versions présentes sur la page, dans l'ordre
   * où elles apparaissent (v1, v2, v3…). Ex. [{ name: "v1", label: "V1" }, { name: "v2", label: "V2" }].
   */
  presets?: { name: string; label: string }[];
};

/**
 * Pastille flottante : ouvre un menu pour changer, en direct, la version de chaque bloc
 * de la page. Déplaçable (Alt+Maj+L pour verrouiller, Alt+Maj+V pour masquer).
 * Le choix reste dans le navigateur (localStorage) : les autres visiteurs ne le voient pas.
 */
export function Blockswap({
  enabled = process.env.NODE_ENV !== "production",
  locale = "en",
  presets: presetsProp,
}: BlockswapProps) {
  const t = TEXTS[locale];
  const [open, setOpen] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [picking, setPicking] = useState(true);
  const [hover, setHover] = useState<Target | null>(null);
  const [selected, setSelected] = useState<
    { kind: "slot"; id: string } | { kind: "el"; el: HTMLElement } | null
  >(null);
  const [focusState, setFocusState] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [, setTick] = useState(0);
  const raw = useSyncExternalStore(
    choicesStore.subscribe,
    choicesStore.read,
    () => "{}",
  );
  const choices = useMemo(() => parse<Record<string, string>>(raw, {}), [raw]);
  const uiRaw = useSyncExternalStore(
    uiStore.subscribe,
    uiStore.read,
    () => "{}",
  );
  const ui = useMemo(() => parse(uiRaw, DEFAULT_UI), [uiRaw]);
  // Position pendant un glissement (enregistrée au lâcher)
  const [drag, setDrag] = useState<{ right: number; bottom: number } | null>(
    null,
  );
  const dragStart = useRef<{
    x: number;
    y: number;
    right: number;
    bottom: number;
    moved: boolean;
  } | null>(null);
  const justDragged = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pos = drag ?? ui;
  // Le menu s'ouvre du côté où il y a de la place, selon la position actuelle (suit le glissement)
  const placement =
    open && typeof window !== "undefined"
      ? {
          up: window.innerHeight - pos.bottom > window.innerHeight / 2,
          alignRight: window.innerWidth - pos.right > window.innerWidth / 2,
        }
      : { up: true, alignRight: true };

  // Échap ou clic en dehors : ferme le menu
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selected) setSelected(null);
      else setOpen(false);
    };
    const onDown = (e: globalThis.PointerEvent) => {
      if (picking) return; // en sélection, les clics sur la page choisissent un élément
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, picking, selected]);

  // Mode sélection : survol = contour, clic = sélection (les clics ne vont pas à la page)
  useEffect(() => {
    if (!open || !picking) {
      setHover(null);
      return;
    }
    const inRoot = (t: EventTarget | null) =>
      Boolean(rootRef.current?.contains(t as Node));
    const onMove = (e: MouseEvent) => {
      if (inRoot(e.target)) return setHover(null);
      const t = targetAt(e);
      setHover((prev) => (prev?.el === t?.el ? prev : t));
    };
    const block = (e: Event) => {
      if (inRoot(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const onClick = (e: MouseEvent) => {
      if (inRoot(e.target)) return;
      block(e);
      const t = targetAt(e);
      if (t) setSelected(t.slotId ? { kind: "slot", id: t.slotId } : { kind: "el", el: t.el });
    };
    const blocked = ["pointerdown", "pointerup", "mousedown", "mouseup", "auxclick", "dblclick", "contextmenu"];
    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onClick, true);
    blocked.forEach((n) => document.addEventListener(n, block, true));
    const previous = document.documentElement.style.cursor;
    document.documentElement.style.cursor = "crosshair";
    // Une iframe avale les événements souris : on la rend « traversable » pour pouvoir la survoler/sélectionner
    const frames = document.createElement("style");
    frames.textContent = `${MEDIA}{pointer-events:none!important}`;
    document.head.appendChild(frames);
    return () => {
      frames.remove();
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("click", onClick, true);
      blocked.forEach((n) => document.removeEventListener(n, block, true));
      document.documentElement.style.cursor = previous;
    };
  }, [open, picking]);

  // Les contours suivent le défilement et le redimensionnement
  useEffect(() => {
    if (!open) return;
    let frame = 0;
    const onChange = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setTick((n) => n + 1));
    };
    window.addEventListener("scroll", onChange, true);
    window.addEventListener("resize", onChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onChange, true);
      window.removeEventListener("resize", onChange);
    };
  }, [open]);

  // Raccourcis clavier : verrouiller / afficher-masquer
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || !e.shiftKey) return;
      if (e.code === "KeyL") {
        e.preventDefault();
        uiStore.write({ ...ui, locked: !ui.locked });
      } else if (e.code === "KeyV") {
        e.preventDefault();
        uiStore.write({ ...ui, hidden: !ui.hidden });
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ui, enabled]);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (ui.locked || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      right: ui.right,
      bottom: ui.bottom,
      moved: false,
    };
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const start = dragStart.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < 4) return;
    start.moved = true;
    setDrag({
      right: clamp(start.right - dx, window.innerWidth - BUTTON_SIZE),
      bottom: clamp(start.bottom - dy, window.innerHeight - BUTTON_SIZE),
    });
  };
  const onPointerUp = () => {
    const start = dragStart.current;
    dragStart.current = null;
    if (start?.moved && drag) {
      justDragged.current = true; // le clic qui suit le lâcher ne doit pas ouvrir le menu
      setTimeout(() => (justDragged.current = false), 0); // et ne bloque pas le suivant
      uiStore.write({ ...ui, ...drag });
    }
    setDrag(null);
  };
  const toggleMenu = () => {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    if (!open) setPicking(true);
    setOpen(!open);
  };

  // Applique les choix, puis suit les changements de la page (navigation, streaming)
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const refresh = () => {
      apply(choices);
      setSlots(scan());
    };
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refresh);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    frame = requestAnimationFrame(refresh);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [choices, enabled]);

  useEffect(() => {
    if (open) return;
    highlight(null);
    setSelected(null);
    setHover(null);
  }, [open]);

  if (!enabled || ui.hidden) return null;

  const presets =
    presetsProp ??
    [
      ...new Map(
        slots.flatMap((s) => s.options).map((o) => [o.name, o.label] as const),
      ),
    ].map(([name, label]) => ({ name, label }));
  const update = (next: Record<string, string>) => choicesStore.write(next);
  const current = (s: Slot) => choices[s.id] ?? s.initial;
  const modified = slots.filter((s) => current(s) !== s.initial).length;
  /** Met tous les blocs de la page sur la version nommée (si elle existe). */
  const setAll = (name: string) => {
    setFocusState(name);
    update({
      ...choices,
      ...Object.fromEntries(
        slots
          .filter((s) => s.options.some((o) => o.name === name))
          .map((s) => [s.id, name]),
      ),
    });
  };
  // Un bouton « toute la page » est actif si tous les blocs concernés affichent cette version
  const allOn = presets.find(({ name }) => {
    const concerned = slots.filter((s) =>
      s.options.some((o) => o.name === name),
    );
    return concerned.length > 0 && concerned.every((s) => current(s) === name);
  })?.name;
  // Version « de référence » : celle du dernier bouton cliqué, sinon celle de toute la page
  const focus = focusState ?? allOn ?? null;
  const focusLabel = presets.find((p) => p.name === focus)?.label ?? focus;
  const onFocus = slots.filter((sl) => current(sl) === focus).length;
  const withoutFocus = slots.filter(
    (sl) => !sl.options.some((o) => o.name === focus),
  ).length;

  const selSlot =
    selected?.kind === "slot"
      ? slots.find((sl) => sl.id === selected.id)
      : undefined;
  const selEl =
    selected?.kind === "el" && selected.el.isConnected ? selected.el : null;
  const selBoxEl = selSlot ? visibleRoot(selSlot.id) : selEl;
  /** Position d'un contour, ou null si l'élément n'est plus affiché (version masquée…). */
  const boxStyle = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    if (!el.isConnected || (r.width === 0 && r.height === 0)) return null;
    return { top: r.top, left: r.left, width: r.width, height: r.height };
  };
  const copyPrompt = (el: HTMLElement) => {
    const text = [
      "With blockswap, give this element several versions: keep its current code as v1 and add v2 (and v3 if useful) next to it, following AI-GUIDE.md.",
      `Element: ${cssPath(el)}`,
      ...(snippet(el) ? [`Text: “${snippet(el)}”`] : []),
    ].join("\n");
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => {});
  };
  const renderPicker = (sl: Slot) => {
    const chosen = sl.options.find((o) => o.name === current(sl));
    return (
      <>
        <select
          aria-label={sl.label}
          className="bsw-select"
          value={current(sl)}
          onChange={(e) => update({ ...choices, [sl.id]: e.target.value })}
        >
          {sl.options.map((o) => (
            <option key={o.name} value={o.name}>
              {o.label}
            </option>
          ))}
        </select>
        {chosen?.description && <p className="bsw-desc">{chosen.description}</p>}
      </>
    );
  };


  return (
    <div
      ref={rootRef}
      className="bsw-root"
      style={{
        right: `min(${pos.right}px, calc(100vw - ${BUTTON_SIZE}px))`,
        bottom: `min(${pos.bottom}px, calc(100vh - ${BUTTON_SIZE}px))`,
      }}
    >
      <style>{CSS}</style>
      {open && (
        <div
          role="dialog"
          aria-label={t.title}
          className="bsw-panel"
          data-up={placement.up}
          data-right={placement.alignRight}
          style={{
            maxHeight: placement.up
              ? Math.max(
                  160,
                  window.innerHeight - pos.bottom - BUTTON_SIZE - 16,
                )
              : Math.max(160, pos.bottom - 16),
          }}
          onMouseLeave={() => highlight(null)}
        >
          <div className="bsw-head">
            <div>
              <p className="bsw-title">{t.title}</p>
              <p className="bsw-sub">
                {slots.length === 0
                  ? t.none
                  : `${t.blocks(slots.length)}${modified ? ` · ${t.modified(modified)}` : ""}`}
              </p>
            </div>
            <button
              type="button"
              className="bsw-close"
              onClick={() => setOpen(false)}
              aria-label={t.close}
            >
              ×
            </button>
          </div>

          {slots.length === 0 ? (
            <p className="bsw-empty">{t.noneLong}</p>
          ) : (
            <>
              <div className="bsw-all">
                <p className="bsw-all-title">{t.siteVersion}</p>
                {presets.length > 0 && (
                  <select
                    aria-label={t.siteVersion}
                    className="bsw-select"
                    value={allOn ?? ""}
                    onChange={(e) => setAll(e.target.value)}
                  >
                    {!allOn && (
                      <option value="" disabled>
                        {t.mixed}
                      </option>
                    )}
                    {presets.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                )}
                {focus && (
                  <p className="bsw-desc">
                    {t.onVersion(onFocus, slots.length, focusLabel!)}
                    {withoutFocus > 0 &&
                      ` · ${t.without(withoutFocus, focusLabel!)}`}
                  </p>
                )}
                <button
                  type="button"
                  className="bsw-pick"
                  data-on={picking}
                  aria-pressed={picking}
                  onClick={() => setPicking(!picking)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3v5M12 16v5M3 12h5M16 12h5" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                  {picking ? t.picking : t.pick}
                </button>
              </div>

              {(selSlot || selEl) && (
                <div className="bsw-sel">
                  <div className="bsw-item-head">
                    <span className="bsw-sel-kicker">{t.selected}</span>
                    <button
                      type="button"
                      className="bsw-link"
                      onClick={() => setSelected(null)}
                    >
                      {t.deselect}
                    </button>
                  </div>
                  {selSlot ? (
                    <>
                      <p className="bsw-sel-name">{selSlot.label}</p>
                      {renderPicker(selSlot)}
                    </>
                  ) : (
                    selEl && (
                      <>
                        <p className="bsw-sel-name">
                          {`<${selEl.tagName.toLowerCase()}>`}{" "}
                          <span className="bsw-sel-text">{snippet(selEl)}</span>
                        </p>
                        <p className="bsw-desc">{t.noVersions}</p>
                        <button
                          type="button"
                          className="bsw-copy"
                          onClick={() => copyPrompt(selEl)}
                        >
                          {copied ? t.copied : t.copyPrompt}
                        </button>
                      </>
                    )
                  )}
                </div>
              )}

              <div className="bsw-foot">
                <span>
                  <kbd>⌥⇧L</kbd>
                  {t.lock}
                  <kbd>⌥⇧V</kbd>
                  {t.hide}
                </span>
                <button
                  type="button"
                  className="bsw-reset"
                  onClick={() => update({})}
                  disabled={modified === 0}
                >
                  {t.reset}
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {open &&
        [
          hover && hover.el !== selBoxEl
            ? { kind: "hover", el: hover.el, tag: hover.label }
            : null,
          selBoxEl ? { kind: "selected", el: selBoxEl, tag: "" } : null,
        ].map((box) => {
          const style = box && boxStyle(box.el);
          return box && style ? (
            <div key={box.kind} className="bsw-box" data-kind={box.kind} style={style}>
              {box.tag && <span className="bsw-box-tag">{box.tag}</span>}
            </div>
          ) : null;
        })}
      <button
        type="button"
        className="bsw-fab"
        data-locked={ui.locked}
        data-dragging={Boolean(drag)}
        onClick={toggleMenu}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-expanded={open}
        aria-label={t.title}
        title={t.fab(
          ui.locked ? t.locked.toLowerCase() : t.unlocked.toLowerCase(),
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path className="bsw-layer-top" d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path className="bsw-layer-bottom" d="m3 13 9 5 9-5" />
        </svg>
        <span
          className="bsw-lock"
          data-locked={ui.locked}
          role="img"
          aria-label={ui.locked ? t.locked : t.unlocked}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path
              d={
                ui.locked
                  ? "M8 11V7a4 4 0 0 1 8 0v4"
                  : "M8 11V7a4 4 0 0 1 7.5-2"
              }
            />
          </svg>
        </span>
      </button>
    </div>
  );
}
