import * as React from 'react';
import { YMark } from './YMark.js';
const __ds_ns = {__errors: []};
const __ds_scope = { YMark };
// Lockup
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
/* Le logo : le Y, puis le nom « youkyi ». Les proportions vivent dans la feuille de style,
   en em du corps du nom. Le nom est du vrai texte : c'est lui qui se lit, le Y reste muet.
   Aucune phrase dessous par défaut ; `baseline` en ajoute une. `accent` met le Y en couleur :
   bleu d'action sur clair, bleu clair sur fond sombre. Le nom ne change pas. */
function Lockup({ size = "md", tone = "ink", accent = false, showMark = true, baseline, clearspace = false, className, ...rest }) {
  return h("div", Object.assign({
    className: cx("yk-lockup", size !== "md" && "yk-lockup--" + size, tone === "white" && "yk-lockup--white", accent && "yk-lockup--accent", clearspace && "yk-lockup--clearspace", className)
  }, rest),
    h("span", { className: "yk-lockup__logo" },
      showMark ? h(__ds_scope.YMark, { className: "yk-lockup__mark", size: null, tone: "current", title: "" }) : null,
      h("span", { className: "yk-lockup__name", translate: "no" }, "youkyi")),
    baseline ? h("span", { className: "yk-lockup__baseline" }, baseline) : null);
}
Object.assign(__ds_scope, { Lockup });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Lockup", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Lockup } = __ds_scope;
