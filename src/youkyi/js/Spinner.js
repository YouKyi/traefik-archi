import * as React from 'react';
const __ds_ns = {__errors: []};
const __ds_scope = {  };
// Spinner
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
/* Le signal de l'accueil : un point et sa traîne parcourent une orbite. Button, Skeleton et SearchField
   reprennent ce dessin. Le remplissage est sur chaque forme : un ancien balisage garde son arc. */
const Icon = ({ className, planete }) => h("svg", { className, viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" },
  h("circle", { cx: 12, cy: 12, r: 9, fill: "none", stroke: "currentColor", strokeWidth: 1.5, opacity: .28 }),
  planete ? h("circle", { cx: 12, cy: 12, r: 4.2, fill: "currentColor", stroke: "none", opacity: .28 }) : null,
  h("path", { d: "M19.79 16.5A9.66 9.66 0 1 1 12 1.7A1.3 1.3 0 0 1 12 4.3A8.37 8.37 0 1 0 19.79 16.5ZM12 .1a2.9 2.9 0 1 1 0 5.8a2.9 2.9 0 1 1 0-5.8Z", fill: "currentColor", stroke: "none" }));
/**
 * Indicateur de chargement. Habillage mince de `.yk-spinner` : `role="status"`,
 * le dessin muet, et la phrase qui dit ce qui charge. Cachée (`hideLabel`), la
 * phrase reste lue par les lecteurs d'écran. Sans phrase, « Chargement… ».
 */
function Spinner({ size = "md", layout = "inline", label, hideLabel = false, className, ...rest }) {
  const s = size === "sm" || size === "lg" ? size : "md";
  return h("span", Object.assign({
    className: cx("yk-spinner", s !== "md" && "yk-spinner--" + s, layout === "stacked" && "yk-spinner--stacked", className),
    role: "status"
  }, rest), h(Icon, { className: "yk-spinner__icon", planete: s === "lg" }), h("span", { className: hideLabel ? "yk-sr-only" : "yk-spinner__label" }, label || "Chargement…"));
}
Spinner.Icon = Icon;
Object.assign(__ds_scope, { Spinner });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Spinner", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Spinner } = __ds_scope;
