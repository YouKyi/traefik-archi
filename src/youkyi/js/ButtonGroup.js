import * as React from 'react';
const __ds_ns = {__errors: []};
const __ds_scope = {  };
// ButtonGroup
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
/**
 * Groupe de boutons : des Button dans un `role="group"` nommé par `label`.
 * Accolés par défaut, espacés avec `attached={false}`. `size` passe aux
 * boutons qui n'en ont pas. Les attributs natifs vont sur le conteneur.
 */
function ButtonGroup({ label, attached = true, block = false, size, className, children, ...rest }) {
  const kids = size ? React.Children.map(children, c => React.isValidElement(c) && c.props.size == null ? React.cloneElement(c, { size: size }) : c) : children;
  return h("div", Object.assign({
    role: "group",
    "aria-label": label,
    className: cx("yk-btngroup", attached && "yk-btngroup--attached", block && "yk-btngroup--block", className)
  }, rest), kids);
}
/**
 * Contrôle segmenté : un choix exclusif, sur des boutons radio natifs dans un
 * <fieldset> nommé par sa légende. Tab entre sur le segment choisi, les
 * flèches changent de segment et le choisissent. Sans valeur de départ, le
 * premier segment disponible est choisi. Les attributs natifs vont sur le <fieldset>.
 */
function SegmentedControl({ legend, hideLegend = false, name, options = [], value, defaultValue, onChange, size = "md", block = false, disabled = false, required = false, className, ...rest }) {
  const auto = React.useId();
  const items = options.map(o => typeof o === "object" ? o : { value: o });
  const [picked, setPicked] = React.useState(defaultValue);
  let current = value;
  if (value === undefined) {
    current = items.some(o => o.value === picked && !o.disabled)
      ? picked : items.find(o => !o.disabled)?.value;
    // Garder le choix en mémoire tant qu'aucune option ne peut le remplacer.
    if (current !== undefined && current !== picked) setPicked(current);
  }
  return h("fieldset", Object.assign({
    className: cx("yk-segmented", size !== "md" && "yk-segmented--" + size, block && "yk-segmented--block", className),
    disabled: disabled
  }, rest),
    h("legend", { className: cx("yk-segmented__legend", hideLegend && "yk-sr-only") }, legend),
    h("div", { className: "yk-segmented__track" },
      items.map(o => h("label", { key: o.value, className: "yk-segmented__option", "data-state": o.state && o.state !== "rest" ? o.state : undefined },
        h("input", {
          type: "radio", className: "yk-segmented__input", name: name || auto, value: o.value, disabled: o.disabled, required: required,
          checked: current === o.value,
          onChange: e => { if (value === undefined) setPicked(o.value); if (onChange) onChange(o.value, e); }
        }),
        h("span", { className: "yk-segmented__face" },
          o.icon ? h("span", { className: "yk-segmented__icon", "aria-hidden": "true" }, o.icon) : null,
          o.label != null ? o.label : o.value)))));
}
Object.assign(__ds_scope, { ButtonGroup, SegmentedControl });
})(); } catch (e) { __ds_ns.__errors.push({ path: "ButtonGroup", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { ButtonGroup, SegmentedControl } = __ds_scope;
