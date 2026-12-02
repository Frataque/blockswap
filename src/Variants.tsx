import type { ElementType, ReactNode } from "react";

export type VariantOption = {
  /** Identifiant de la version (ex. "v1", "v2", "v3"). */
  name: string;
  /** Nom court affiché dans le sélecteur. */
  label: string;
  /** Phrase affichée sous le sélecteur quand cette version est choisie. */
  description?: string;
  node: ReactNode;
};

export type VariantsProps = {
  /** Identifiant unique du bloc dans la page. */
  id: string;
  /** Nom du bloc dans le menu. */
  label: string;
  /** Version affichée par défaut (celle que voient les visiteurs). */
  initial: string;
  options: VariantOption[];
  /**
   * Outil actif ? Par défaut : seulement hors production.
   * Inactif : seule la version `initial` est rendue, sans enveloppe HTML.
   */
  enabled?: boolean;
  /**
   * Balise qui enveloppe chaque version quand l'outil est actif (jamais en production).
   * Par défaut "div". Mets "span" à l'intérieur d'un <p>, d'un <button>, d'un <a> ou de tout texte en ligne,
   * pour garder un HTML valide. Elle est affichée en `display: contents` : sans effet sur la mise en page.
   */
  as?: ElementType;
};

/**
 * Un bloc de la page qui existe en plusieurs versions.
 * Actif : toutes les versions sont dans le HTML (une seule visible) ; <Blockswap /> bascule.
 * Inactif : rend uniquement la version `initial`. Composant serveur ou client, sans hook.
 */
export function Variants({
  id,
  label,
  initial,
  options,
  enabled = process.env.NODE_ENV !== "production",
  as: Wrapper = "div",
}: VariantsProps) {
  if (!enabled) return <>{options.find((o) => o.name === initial)?.node}</>;
  return (
    <>
      {options.map((o) => (
        <Wrapper
          key={o.name}
          style={{ display: o.name === initial ? "contents" : "none" }}
          hidden={o.name !== initial}
          data-blockswap-slot={id}
          data-blockswap-label={label}
          data-blockswap-initial={initial}
          data-blockswap-option={o.name}
          data-blockswap-option-label={o.label}
          data-blockswap-option-description={o.description}
        >
          {o.node}
        </Wrapper>
      ))}
    </>
  );
}
