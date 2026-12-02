export type Locale = "en" | "fr";

export const TEXTS = {
  en: {
    title: "Page versions",
    none: "No block to compare here",
    noneLong:
      "This page has no block with several versions. Wrap a block in <Variants> to add one.",
    blocks: (n: number) => `${n} block${n > 1 ? "s" : ""}`,
    modified: (n: number) => `${n} changed`,
    wholePage: "Whole page",
    differs: "Different from the default version",
    show: "Show",
    lock: "lock",
    hide: "hide",
    reset: "Reset",
    close: "Close",
    locked: "Locked",
    unlocked: "Unlocked",
    fab: (state: string) =>
      `Page versions · ${state} · Alt+Shift+L lock · Alt+Shift+V hide`,
  },
  fr: {
    title: "Versions de la page",
    none: "Aucun bloc à comparer ici",
    noneLong:
      "Cette page n’a pas de bloc en plusieurs versions. Enveloppe un bloc dans <Variants> pour en ajouter.",
    blocks: (n: number) => `${n} bloc${n > 1 ? "s" : ""}`,
    modified: (n: number) => `${n} modifié${n > 1 ? "s" : ""}`,
    wholePage: "Toute la page",
    differs: "Différent de la version par défaut",
    show: "Voir",
    lock: "verrou",
    hide: "masquer",
    reset: "Réinitialiser",
    close: "Fermer",
    locked: "Verrouillée",
    unlocked: "Déverrouillée",
    fab: (state: string) =>
      `Versions de la page · ${state} · Alt+Maj+L verrouiller · Alt+Maj+V masquer`,
  },
} as const;
