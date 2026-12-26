import * as React from 'react';
import { Spinner } from './Spinner.js';
const __ds_ns = {__errors: []};
const __ds_scope = { Spinner };
// Button
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
/**
 * Habillage mince de `.yk-btn` : la géométrie, les variantes et les états vivent
 * dans la feuille de style. Pendant un chargement, le bouton porte `aria-busy`,
 * garde sa largeur (les deux faces partagent la même case) et ne se clique plus,
 * sans perdre le focus. Avec `action`, il suit la promesse jusqu'au résultat ;
 * avec `status`, c'est le parent qui dit où il en est.
 */
function Button({ variant = "secondary", size = "md", onDark = false, block = false, iconOnly = false, icon, loading = false, loadingLabel, action, status, steps, step, doneLabel = "Terminé", errorLabel = "Réessayer", onStatusChange, state, disabled = false, onClick, className, children, ...rest }) {
  const [propre, passer] = React.useState({ status: "idle", step: 0 });
  const tour = React.useRef(0);
  const retour = React.useRef(0);
  React.useEffect(() => () => { tour.current++; clearTimeout(retour.current); }, []);
  const suivi = Boolean(action) || status !== undefined;
  const ou = status !== undefined ? status : propre.status;
  const occupe = loading || ou === "busy";
  const lancer = async e => {
    if (onClick) onClick(e);
    if (e.defaultPrevented || ou === "done") return;
    const moi = ++tour.current;
    const poser = (suite, erreur) => {
      if (tour.current !== moi) return;
      passer({ status: suite, step: 0 });
      if (onStatusChange) onStatusChange(suite, erreur);
    };
    clearTimeout(retour.current);
    poser("busy");
    try {
      await action(n => { if (tour.current === moi) passer({ status: "busy", step: n }); });
      poser("done");
      retour.current = setTimeout(() => poser("idle"), 2600);
    } catch (erreur) { poser("error", erreur); }
  };
  const props = Object.assign(action ? { type: "button" } : {}, {
    className: cx("yk-btn", "yk-btn--" + variant, size !== "md" && "yk-btn--" + size, onDark && "yk-btn--on-dark", block && "yk-btn--block", iconOnly && "yk-btn--icon", suivi && "yk-btn--tracked", className),
    "data-state": state && state !== "rest" ? state : undefined,
    "data-status": suivi && ou !== "idle" ? ou : undefined,
    "aria-busy": occupe ? true : undefined,
    disabled: disabled,
    onClick: occupe ? e => e.preventDefault() : action ? lancer : onClick
  }, rest);
  const iconNode = icon ? h("span", { className: "yk-btn__icon" }, icon) : null;
  if (suivi) return h(Suivi, { props, face: [iconNode, children], ou, pas: step !== undefined ? step : propre.step, steps, mots: [loadingLabel != null ? loadingLabel : "En cours…", doneLabel, errorLabel] });
  if (!loading && loadingLabel == null) return h("button", props, iconNode, children);
  return h("button", props,
    h("span", { className: "yk-btn__face" }, iconNode, children),
    h("span", { className: "yk-btn__busy" }, h(__ds_scope.Spinner.Icon, { className: "yk-btn__spinner" }), loadingLabel != null ? loadingLabel : children));
}
/* Le bouton suivi : le libellé, puis le signal et ses mots, dans la même case. Tous les
   mots sont là dès le repos : le plus long fixe la largeur. L'orbite d'attente se ferme
   en coche, ou devient une flèche de retour. */
const cache = ici => ({ "data-on": ici ? "" : undefined, "aria-hidden": ici ? undefined : "true" });
function Suivi({ props, face, ou, pas, steps, mots: [attente, fait, echec] }) {
  const mots = (steps && steps.length ? steps : [attente]).concat(fait, echec);
  const la = ou === "done" ? mots.length - 2 : ou === "error" ? mots.length - 1 : Math.min(pas, mots.length - 3);
  const actif = ou !== "idle";
  return h(React.Fragment, null,
    h("button", props,
      h("span", Object.assign({ className: "yk-btn__stage", "data-past": "" }, cache(!actif)), face[0], face[1]),
      h("span", Object.assign({ className: "yk-btn__stage" }, cache(actif)),
        h("span", { className: "yk-btn__signal", "aria-hidden": "true" }, h(__ds_scope.Spinner.Icon, { className: "yk-btn__spinner" }),
          h("svg", { className: "yk-btn__result", viewBox: "0 0 24 24", focusable: "false" },
            h("path", { className: "yk-btn__ring", pathLength: 1, d: "M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18" }),
            h("path", { className: "yk-btn__check", pathLength: 1, d: "m8 12.4 2.8 2.8 5.4-6" }),
            h("path", { className: "yk-btn__retry", pathLength: 1, d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5" }))),
        h("span", { className: "yk-btn__words" }, mots.map((m, i) => h("span", Object.assign({ key: i, "data-past": i < la ? "" : undefined }, cache(actif && i === la)), m)))),
      steps && steps.length ? h("span", { className: "yk-btn__steps", "aria-hidden": "true" },
        steps.map((s, i) => h("span", { key: i, className: "yk-btn__step", "data-done": ou === "done" || i <= pas ? "" : undefined }))) : null),
    h("span", { className: "yk-sr-only", role: "status" }, actif ? mots[la] : ""));
}
// La confirmation ne passe jamais par click, ni par la soumission d'un formulaire.
function HoldButton({ children, icon, size, disabled, onConfirm, className, ...rest }) {
  const inactif = disabled || String(rest["aria-disabled"]) === "true";
  const [cycle, relancer] = React.useState(0);
  const [appui, presser] = React.useState(false);
  const source = React.useRef(null);
  const confirmer = React.useRef(onConfirm);
  React.useEffect(() => { confirmer.current = onConfirm; }, [onConfirm]);
  const duree = 2000;
  const annuler = () => { source.current = null; presser(false); };
  const commencer = id => {
    if (inactif || source.current !== null) return;
    source.current = id;
    relancer(n => n + 1);
    presser(true);
  };
  React.useEffect(() => {
    if (!appui) return;
    if (inactif) { annuler(); return; }
    const timer = setTimeout(() => {
      if (source.current === null || document.hidden) return annuler();
      annuler();
      confirmer.current();
    }, duree);
    window.addEventListener("blur", annuler);
    document.addEventListener("visibilitychange", annuler);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("blur", annuler);
      document.removeEventListener("visibilitychange", annuler);
    };
  }, [appui, cycle, inactif]);
  const fin = e => { if (source.current === e.pointerId) annuler(); };
  const face = h("span", { className: "yk-btn__face" }, icon && h("span", { className: "yk-btn__icon" }, icon), children);
  return h(Button, Object.assign({}, rest, {
    type: "button", size, disabled, className: cx("yk-btn--hold", className), onClick: undefined,
    state: appui ? "active" : undefined,
    onPointerDown(e) {
      if (!e.isPrimary || e.button !== 0 || inactif) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      commencer(e.pointerId);
    },
    onPointerMove(e) {
      if (source.current !== e.pointerId) return;
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) annuler();
    },
    onPointerUp: fin, onPointerCancel: fin, onLostPointerCapture: fin, onBlur: annuler,
    onContextMenu: e => e.preventDefault(),
    onKeyDown(e) {
      if (e.key === "Escape") annuler();
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) commencer(e.key);
    },
    onKeyUp(e) { if (source.current === e.key) annuler(); }
  }), face, h("span", { key: cycle, className: "yk-btn__fill", "aria-hidden": true, style: { animationDuration: duree + "ms" } }, face));
}
Object.assign(__ds_scope, { Button, HoldButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Button", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Button, HoldButton } = __ds_scope;
