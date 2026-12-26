import * as React from 'react';
const __ds_ns = {__errors: []};
const __ds_scope = {  };
// Switch
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
/**
 * Habillage mince de `.yk-switch`. Un <input type="checkbox" role="switch">
 * natif porte l'état, annoncé « activé » ou « désactivé » ; la piste et le
 * pouce sont peints par la feuille de style. Le réglage s'applique au geste,
 * sans bouton de validation. `className` et `style` vont sur la ligne.
 */
function Switch({ label, state, onChange, className, style, ...rest }) {
  return h("label", { className: cx("yk-switch", className), "data-state": state && state !== "rest" ? state : undefined, style: style },
    h("input", Object.assign({ type: "checkbox", role: "switch", className: "yk-switch__input", onChange: onChange ? e => onChange(e.target.checked, e) : undefined }, rest)),
    h("span", { className: "yk-switch__track", "aria-hidden": "true" }),
    label ? h("span", { className: "yk-switch__label" }, label) : null);
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Switch", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Switch } = __ds_scope;
