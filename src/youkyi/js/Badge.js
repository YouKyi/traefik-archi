import * as React from 'react';
const __ds_ns = {__errors: []};
const __ds_scope = {  };
// Badge
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
/* Badge : un mot en capitales, au gabarit de la sévérité. `ok` est l'ancien nom
   de `verified`, encore lu par le statut d'un constat. */
const ALIAS = { ok: "verified" };
function Badge({ tone = "neutral", solid = false, className, children, ...rest }) {
  const t = ALIAS[tone] || tone;
  return React.createElement("span", Object.assign({
    className: cx("yk-badge", t !== "neutral" && "yk-badge--" + t, solid && "yk-badge--solid", className)
  }, rest), children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Badge", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Badge } = __ds_scope;
