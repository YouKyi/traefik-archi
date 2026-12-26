import * as React from 'react';
const __ds_ns = {__errors: []};
const __ds_scope = {  };
// Select
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
/**
 * Liste déroulante : un <select> natif dans le cadre de `.yk-field`
 * (`.yk-select`). Mêmes libellé, message et états que Input. Les options
 * viennent de `options` (textes ou objets) ou des enfants <option>.
 * `className` et `style` vont sur le cadre, les autres attributs sur le select.
 */
function Select({ label, optional = false, hint, error, success, size = "md", state, disabled = false, options, placeholder, id, className, style, children, ...rest }) {
  const auto = React.useId();
  const selectId = id || auto;
  const msgId = selectId + "-msg";
  const msg = error ? h(React.Fragment, null, "Erreur : ", error) : success || hint;
  const items = options ? options.map(o => {
    const v = typeof o === "object" ? o : { value: o };
    return h("option", { key: v.value, value: v.value, disabled: v.disabled }, v.label != null ? v.label : v.value);
  }) : children;
  return h("div", {
    className: cx("yk-field", size !== "md" && "yk-field--" + size, error && "yk-field--error", !error && success && "yk-field--success", disabled && "yk-field--disabled", className),
    "data-state": state && state !== "rest" ? state : undefined,
    style: style
  },
    label ? h("label", { className: "yk-field__label", htmlFor: selectId }, label, optional ? h("span", { className: "yk-field__optional" }, " (facultatif)") : null) : null,
    h("div", { className: "yk-field__box yk-select" },
      h("select", Object.assign({ id: selectId, className: "yk-field__input yk-select__control", disabled: disabled, "aria-invalid": error ? true : undefined }, rest, { "aria-describedby": cx(rest["aria-describedby"], msg && msgId) || undefined }),
        placeholder != null ? h("option", { value: "" }, placeholder) : null,
        items),
      h("svg", { className: "yk-select__chevron", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", focusable: "false" }, h("path", { d: "m6 9 6 6 6-6" }))),
    h("div", { id: msgId, className: "yk-field__msg", "aria-live": "polite" }, msg || null));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Select", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Select } = __ds_scope;
