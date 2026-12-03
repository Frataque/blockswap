(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------ */
  /* 1. Hero headline swatch switcher                                   */
  /* ------------------------------------------------------------------ */
  const swapRoot = document.querySelector("[data-swap]");
  const swapButtons = [...document.querySelectorAll(".swap-ctl .vchip[data-v]")];
  let currentSwap = "v1";

  function setHeadlineVersion(next) {
    if (!swapRoot || next === currentSwap) return;
    const prevLine = swapRoot.querySelector(`.swap-line[data-v="${currentSwap}"]`);
    const nextLine = swapRoot.querySelector(`.swap-line[data-v="${next}"]`);
    if (!nextLine) return;

    prevLine?.classList.remove("is-on");
    nextLine.classList.add("is-on");
    currentSwap = next;

    swapButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.v === next));
    });
  }

  swapButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => setHeadlineVersion(btn.dataset.v));
    btn.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      const target = swapButtons[(idx + dir + swapButtons.length) % swapButtons.length];
      target.focus();
      setHeadlineVersion(target.dataset.v);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 2. Copy buttons (install command & AGENTS.md snippet)              */
  /* ------------------------------------------------------------------ */
  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        /* fallback below */
      }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  document.querySelectorAll(".copy").forEach((btn) => {
    let resetTimer = null;
    const labelEl = btn.querySelector(".copy-label");
    const origLabel = labelEl?.textContent ?? "Copy";

    btn.addEventListener("click", async () => {
      let text = btn.dataset.copy;
      if (!text && btn.dataset.copyFrom) {
        text = document.querySelector(btn.dataset.copyFrom)?.textContent ?? "";
      }
      if (!text) return;
      await copyText(text.trim());
      btn.classList.add("is-copied");
      if (labelEl) labelEl.textContent = "Copied";
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        btn.classList.remove("is-copied");
        if (labelEl) labelEl.textContent = origLabel;
      }, 1800);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 3. Magnetic button inner surface (never shifts outer hit area)     */
  /* ------------------------------------------------------------------ */
  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      const inner = el.querySelector(".btn-inner");
      if (!inner) return;
      el.addEventListener("pointermove", (e) => {
        if (reducedMotion.matches) return;
        const r = el.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 10;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        inner.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        inner.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. Live demo iframe bridge + scrubber + guided tour   */
  /* ------------------------------------------------------------------ */
  const iframe = document.querySelector("[data-demo]");
  const hint = document.querySelector("[data-hint]");
  const readout = document.querySelector("[data-readout]");
  const siteButtons = [...document.querySelectorAll("[data-site]")];
  const tourBtn = document.querySelector("[data-tour]");
  const tourBtnLabel = tourBtn?.querySelector("span");

  let tourPlaying = false;

  function sendDemo(payload) {
    if (!iframe?.contentWindow) return;
    iframe.contentWindow.postMessage({ source: "bsw-landing", ...payload }, location.origin);
  }

  function renderDemoState(choices) {
    if (!choices) return;
    const h = choices["hero-title"] || "v2";
    const c = choices.cta || "v2";
    const f = choices.features || "v2";
    const fmt = (v) => v.toUpperCase();

    if (readout) {
      const badges = readout.querySelectorAll("b");
      const vals = [h, c, f];
      if (badges.length === 3) {
        badges.forEach((b, i) => {
          b.dataset.v = vals[i];
          b.textContent = fmt(vals[i]);
        });
      }
    }

    const unified = h === c && c === f ? h : null;
    siteButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(unified !== null && btn.dataset.site === unified));
    });
  }

  siteButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      hint?.classList.add("is-gone");
      sendDemo({ type: "site", version: btn.dataset.site });
    });
    btn.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      const target = siteButtons[(idx + dir + siteButtons.length) % siteButtons.length];
      target.focus();
      hint?.classList.add("is-gone");
      sendDemo({ type: "site", version: target.dataset.site });
    });
  });

  tourBtn?.addEventListener("click", () => {
    hint?.classList.add("is-gone");
    sendDemo({ type: tourPlaying ? "stop" : "tour" });
  });

  window.addEventListener("message", (e) => {
    if (e.origin !== location.origin || e.data?.source !== "bsw-demo") return;
    if (e.data.type === "panel" && e.data.open) {
      hint?.classList.add("is-gone");
    }
    if (e.data.type === "tour") {
      tourPlaying = e.data.state === "start";
      tourBtn?.classList.toggle("is-playing", tourPlaying);
      if (tourBtnLabel) {
        tourBtnLabel.textContent = tourPlaying ? "Stop tour" : "Play the tour";
      }
      if (tourPlaying) hint?.classList.add("is-gone");
    }
    if (e.data.type === "state") {
      renderDemoState(e.data.choices);
    }
  });

  /* ------------------------------------------------------------------ */
  /* 5. Problem section scroll-driven story (Diff -> Swatch Flip)       */
  /* ------------------------------------------------------------------ */
  const story = document.querySelector("[data-story]");
  const diffLines = document.querySelector("[data-diff]");

  if (story) {
    story.dataset.phase = "diff";
    let rafId = 0;

    const updateStory = () => {
      rafId = 0;
      if (reducedMotion.matches || window.innerWidth < 920) {
        story.dataset.phase = "diff";
        diffLines?.style.setProperty("--diff-y", "0px");
        return;
      }
      const rect = story.getBoundingClientRect();
      const scrollable = Math.max(1, story.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));

      const phase = progress >= 0.5 ? "flip" : "diff";
      if (story.dataset.phase !== phase) {
        story.dataset.phase = phase;
      }
      if (diffLines) {
        const diffScroll = Math.min(1, progress / 0.5);
        diffLines.style.setProperty("--diff-y", `${(-diffScroll * 130).toFixed(1)}px`);
      }
    };

    const scheduleStory = () => {
      if (!rafId) rafId = requestAnimationFrame(updateStory);
    };

    window.addEventListener("scroll", scheduleStory, { passive: true });
    window.addEventListener("resize", scheduleStory, { passive: true });
    reducedMotion.addEventListener("change", scheduleStory);
    updateStory();
  }

  /* ------------------------------------------------------------------ */
  /* 6. Features: swatch list + one card (ARIA tabs)                     */
  /* ------------------------------------------------------------------ */
  const deck = document.querySelector("[data-deck]");
  const deckPrev = document.querySelector("[data-deck-prev]");
  const deckNext = document.querySelector("[data-deck-next]");

  if (deck) {
    const tabs = [...deck.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    let activeIdx = Math.max(0, tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"));

    function selectFeature(idx, focusTab = false) {
      activeIdx = (idx + tabs.length) % tabs.length;
      tabs.forEach((tab, i) => {
        const on = i === activeIdx;
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[i]?.classList.toggle("is-on", on);
      });
      if (focusTab) tabs[activeIdx].focus();
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => selectFeature(i));
      tab.addEventListener("keydown", (e) => {
        const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        selectFeature(next, true);
      });
    });

    deckPrev?.addEventListener("click", () => selectFeature(activeIdx - 1));
    deckNext?.addEventListener("click", () => selectFeature(activeIdx + 1));
  }

  /* ------------------------------------------------------------------ */
  /* 7. Menu behind the logo                                            */
  /* ------------------------------------------------------------------ */
  const menuRoot = document.querySelector("[data-menu]");
  if (menuRoot) {
    const trigger = menuRoot.querySelector(".brand");
    const setMenu = (open, returnFocus = false) => {
      menuRoot.dataset.open = String(open);
      trigger.setAttribute("aria-expanded", String(open));
      trigger.setAttribute("aria-label", open ? "blockswap, close the menu" : "blockswap, open the menu");
      if (!open && returnFocus) trigger.focus();
    };
    trigger.addEventListener("click", () => setMenu(menuRoot.dataset.open !== "true"));
    document.addEventListener("pointerdown", (e) => {
      if (!menuRoot.contains(e.target)) setMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuRoot.dataset.open === "true") setMenu(false, true);
    });
    menuRoot.querySelector(".menu").addEventListener("click", (e) => {
      if (e.target.closest("a")) setMenu(false);
    });
  }
})();
