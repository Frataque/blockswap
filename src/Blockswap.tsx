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

/** Fait défiler jusqu'au bloc et le fait clignoter. */
function reveal(id: string) {
  const el = visibleRoot(id);
  el?.scrollIntoView({ behavior: "smooth", block: "center" });
  el?.animate(
    [
      { outline: `3px solid ${ACCENT}`, outlineOffset: "8px" },
      { outline: "3px solid transparent", outlineOffset: "8px" },
    ],
    { duration: 1400 },
  );
}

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

export type BlockswapProps = {
  /** Outil actif ? Par défaut : seulement hors production. */
  enabled?: boolean;
  /** Langue du menu. */
  locale?: Locale;
  /**
   * Boutons « toute la page » : chaque entrée met tous les blocs qui ont cette version
   * sur cette version. Ex. [{ name: "before", label: "Before" }, { name: "after", label: "After" }].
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
  presets = [
    { name: "before", label: "Before" },
    { name: "after", label: "After" },
  ],
}: BlockswapProps) {
  const t = TEXTS[locale];
  const [open, setOpen] = useState(false);
  const [slots, setSlots] = useState<Slot[]>([]);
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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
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
    if (!open) highlight(null);
  }, [open]);

  if (!enabled || ui.hidden) return null;

  const update = (next: Record<string, string>) => choicesStore.write(next);
  const current = (s: Slot) => choices[s.id] ?? s.initial;
  const modified = slots.filter((s) => current(s) !== s.initial).length;
  /** Met tous les blocs de la page sur la version nommée (si elle existe). */
  const setAll = (name: string) =>
    update({
      ...choices,
      ...Object.fromEntries(
        slots
          .filter((s) => s.options.some((o) => o.name === name))
          .map((s) => [s.id, name]),
      ),
    });
  // Un bouton « toute la page » est actif si tous les blocs concernés affichent cette version
  const allOn = presets.find(({ name }) => {
    const concerned = slots.filter((s) =>
      s.options.some((o) => o.name === name),
    );
    return concerned.length > 0 && concerned.every((s) => current(s) === name);
  })?.name;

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
              {presets.length > 0 && (
                <div className="bsw-all">
                  <div
                    role="group"
                    aria-label={t.wholePage}
                    className="bsw-seg"
                    style={{
                      gridTemplateColumns: `repeat(${presets.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {presets.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => setAll(p.name)}
                        aria-pressed={allOn === p.name}
                        data-on={allOn === p.name}
                      >
                        {t.wholePage} : {p.label.toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <ul className="bsw-list">
                {slots.map((s) => {
                  const chosen = s.options.find((o) => o.name === current(s));
                  return (
                    <li
                      key={s.id}
                      className="bsw-item"
                      onMouseEnter={() => highlight(s.id)}
                      onFocus={() => highlight(s.id)}
                    >
                      <div className="bsw-item-head">
                        <span className="bsw-item-name">
                          {current(s) !== s.initial && (
                            <span className="bsw-dot" title={t.differs} />
                          )}
                          {s.label}
                        </span>
                        <button
                          type="button"
                          className="bsw-link"
                          onClick={() => reveal(s.id)}
                        >
                          {t.show}
                        </button>
                      </div>
                      <div
                        role="radiogroup"
                        aria-label={s.label}
                        className="bsw-seg"
                        style={{
                          gridTemplateColumns: `repeat(${s.options.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {s.options.map((o) => {
                          const on = current(s) === o.name;
                          return (
                            <label key={o.name} data-on={on}>
                              <input
                                type="radio"
                                name={`blockswap-${s.id}`}
                                checked={on}
                                onChange={() =>
                                  update({ ...choices, [s.id]: o.name })
                                }
                                className="bsw-sr"
                              />
                              {o.label}
                            </label>
                          );
                        })}
                      </div>
                      {chosen?.description && (
                        <p className="bsw-desc">{chosen.description}</p>
                      )}
                    </li>
                  );
                })}
              </ul>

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
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 13 9 5 9-5" />
        </svg>
        {slots.length > 0 && <span className="bsw-count">{slots.length}</span>}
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
