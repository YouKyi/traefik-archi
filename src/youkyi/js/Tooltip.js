import * as React from 'react';
const __ds_ns = {__errors: []};
const __ds_scope = {  };
// Tooltip
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
/* Infobulle : elle s'ouvre au survol, au focus et au toucher, se ferme par Échap, en quittant
   le déclencheur ou en touchant ailleurs. Elle décrit son déclencheur par `aria-describedby`.
   Le déclencheur est l'unique enfant et doit pouvoir recevoir le focus (un bouton).
   `open` fige l'état pour la documentation. */
function Tooltip({ content, placement = "top", open, className, children, ...rest }) {
  const id = React.useId();
  const racine = React.useRef(null);
  const toucher = React.useRef(false);
  const [vu, setVu] = React.useState(false);
  const [instant, setInstant] = React.useState(false);
  const afficher = (visible, clavier = false) => {
    setInstant(clavier);
    setVu(visible);
  };
  React.useEffect(() => {
    if (!vu) return undefined;
    // Échap ne ferme que la bulle : la fenêtre qui la porte reste ouverte
    const touche = (e) => { if (e.key === "Escape") { e.preventDefault(); afficher(false, true); } };
    const ailleurs = (e) => { if (racine.current && !racine.current.contains(e.target)) afficher(false); };
    document.addEventListener("keydown", touche);
    document.addEventListener("pointerdown", ailleurs);
    return () => {
      document.removeEventListener("keydown", touche);
      document.removeEventListener("pointerdown", ailleurs);
    };
  }, [vu]);
  const enfant = React.Children.only(children);
  const ouverte = open === undefined ? vu : open;
  return h("span", Object.assign({
    ref: racine,
    className: cx("yk-tooltip", "yk-tooltip--" + placement, className),
    "data-open": ouverte ? "" : undefined,
    "data-instant": instant || open !== undefined ? "" : undefined,
    onPointerEnter: (e) => {
      if (e.pointerType === "mouse" && matchMedia("(hover: hover) and (pointer: fine)").matches) afficher(true);
    },
    onPointerLeave: (e) => {
      if (e.pointerType === "mouse" && !e.currentTarget.querySelector(":focus-visible")) afficher(false);
    },
    onPointerDown: (e) => { toucher.current = e.pointerType !== "mouse"; },
    onClick: () => { if (toucher.current) afficher(!vu); toucher.current = false; },
    onFocus: e => { if (!toucher.current && e.target.matches(":focus-visible")) afficher(true, true); },
    onBlur: () => { if (vu) afficher(false, instant); }
  }, rest),
    React.cloneElement(enfant, { "aria-describedby": cx(enfant.props["aria-describedby"], id) }),
    h("span", { id, role: "tooltip", inert: !ouverte, className: "yk-tooltip__bubble" }, content));
}
Object.assign(__ds_scope, { Tooltip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Tooltip", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Tooltip } = __ds_scope;
