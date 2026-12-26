import * as React from 'react';
import { ButtonGroup, SegmentedControl } from './ButtonGroup.js';
const __ds_ns = {__errors: []};
const __ds_scope = { ButtonGroup, SegmentedControl };
// ThemeSwitch
try { (() => {
const h = React.createElement;
const CLE = "yk-theme";
// Plusieurs racines React sur la page peuvent piloter la même apparence.
const selecteurs = new Set();
let choixPage;
const abonner = f => { selecteurs.add(f); return () => { selecteurs.delete(f); }; };
const ico = (...d) => h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, ...d);
const CHOIX = [
  { value: "systeme", label: (document.documentElement.lang === "en" ? "System" : "Système"), icon: ico(h("rect", { x: 2, y: 3, width: 20, height: 14, rx: 2 }), h("path", { d: "M8 21h8M12 17v4" })) },
  { value: "clair", label: (document.documentElement.lang === "en" ? "Light" : "Clair"), icon: ico(h("circle", { cx: 12, cy: 12, r: 4 }), h("path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })) },
  { value: "sombre", label: (document.documentElement.lang === "en" ? "Dark" : "Sombre"), icon: ico(h("path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" })) }
];
const lire = () => { try { const t = localStorage.getItem(CLE); return t === "clair" || t === "sombre" ? t : "systeme"; } catch (e) { return "systeme"; } };
// Ne réécrit pas un thème déjà posé.
const peindre = v => {
  const r = document.documentElement;
  if (v === "systeme") r.removeAttribute("data-theme"); else if (r.getAttribute("data-theme") !== v) r.setAttribute("data-theme", v);
};
/* Le passage d'un thème à l'autre : la nuit descend du haut de la page, le jour se lève du bas
   (voir 15b-theme-sweep.css). Sans changement visible, sans l'API ou en mouvement réduit, le thème se pose d'un coup. */
let passage;
function balayer(vers, appliquer) {
  const r = document.documentElement, vu = v => v === "clair" || v === "sombre" ? v : matchMedia("(prefers-color-scheme: dark)").matches ? "sombre" : "clair";
  // un passage en cours n'a peut-être pas encore posé son thème : le suivant attend son tour, pour que le dernier choix l'emporte
  if (!passage && (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches || vu(r.getAttribute("data-theme")) === vu(vers))) return appliquer();
  r.dataset.sweep = vu(vers) === "sombre" ? "night" : "day";
  const celui = passage = document.startViewTransition(appliquer);
  celui.ready.catch(() => { /* passage interrompu par le suivant */ });
  celui.finished.finally(() => { if (passage === celui) { passage = null; delete r.dataset.sweep; } });
}
/* Apparence : Système (le réglage de l'appareil), Clair ou Sombre. Le choix se
   garde dans localStorage (`yk-theme`) et se pose sur la racine en
   `data-theme` ; Système retire l'attribut. Le script de tête (voir la fiche)
   l'applique avant le premier affichage. `apply={false}` : ne touche ni la page
   ni le stockage (documentation). `sweep` : réservé à la vitrine. */
function ThemeSwitch({ legend = (document.documentElement.lang === "en" ? "Appearance" : "Apparence"), value, defaultValue, onChange, apply = true, sweep = false, ...rest }) {
  const [picked, setPicked] = React.useState(defaultValue !== undefined ? defaultValue : "systeme");
  const autonome = apply && value === undefined;
  // Le choix gardé ne se lit que dans le navigateur : le serveur rend `picked`, React accorde après l'hydratation.
  // Un changement de menu peut démonter tous les sélecteurs sans quitter la page : `choixPage` survit.
  const garde = React.useSyncExternalStore(abonner, () => autonome ? choixPage ??= defaultValue !== undefined ? defaultValue : lire() : picked, () => picked);
  const current = value !== undefined ? value : garde;
  // Un autre onglet a changé le choix : la page et ses sélecteurs suivent, d'un coup et sans `onChange`.
  React.useEffect(() => {
    if (!autonome) return;
    const suivre = e => {
      if (e.key !== null && e.key !== CLE) return;
      peindre(choixPage = lire());
      selecteurs.forEach(actualiser => actualiser());
    };
    window.addEventListener("storage", suivre);
    return () => window.removeEventListener("storage", suivre);
  }, [autonome]);
  const change = v => {
    const poser = () => {
      peindre(v);
      if (onChange) onChange(v);
    };
    if (apply) {
      try { if (v === "systeme") localStorage.removeItem(CLE); else localStorage.setItem(CLE, v); } catch (e) { /* stockage refusé : le choix vaut pour la page */ }
      choixPage = v;
      selecteurs.forEach(actualiser => actualiser());
      if (sweep) balayer(v, poser); else poser();
      return;
    }
    if (value === undefined) setPicked(v);
    if (onChange) onChange(v);
  };
  return h(__ds_scope.SegmentedControl, Object.assign({ legend, options: CHOIX, value: current, onChange: change, size: "sm" }, rest));
}
Object.assign(__ds_scope, { ThemeSwitch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ThemeSwitch", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { ThemeSwitch } = __ds_scope;
