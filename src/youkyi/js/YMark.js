import * as React from 'react';
const __ds_ns = {__errors: []};
const __ds_scope = {  };
// YMark
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
/* Le Y seul. Le cadre colle au dessin (128 × 180) : `size` est sa hauteur, la largeur suit.
   Le tracé est celui de la charte, il n'est jamais redessiné ni déformé.
   Sans `title`, le Y est décoratif et reste muet (dans le logo, le nom se lit déjà). */
const P1 = "M 56.4590 30 L 98.8197 30 L 167.3607 209.4427 L 125 209.4427 Z";
const P2 = "M 183.5410 30 L 141.1803 30 L 128.6603 62.7780 L 149.8406 118.2289 Z";
function YMark({ size = 40, tone = "ink", title = "youkyi", className, ...rest }) {
  const haut = typeof size === "number" ? size : null;
  return h("svg", Object.assign({
    className: cx("yk-ymark", tone !== "ink" && "yk-ymark--" + tone, className),
    viewBox: "56 30 128 180",
    width: haut ? Math.round(haut * 128 / 180 * 100) / 100 : undefined,
    height: haut || undefined,
    role: title ? "img" : undefined,
    "aria-label": title || undefined,
    "aria-hidden": title ? undefined : "true"
  }, rest), h("path", { d: P1 }), h("path", { d: P2 }));
}
Object.assign(__ds_scope, { YMark });
})(); } catch (e) { __ds_ns.__errors.push({ path: "YMark", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { YMark } = __ds_scope;
