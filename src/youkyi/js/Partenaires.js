import * as React from 'react';
const __ds_ns = {__errors: []};
const __ds_scope = {  };
// Partenaires
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
/**
 * Partenaires. Habillage mince de `.yk-partners` : un intitulé en étiquette,
 * puis une rangée de logos, gris au repos, en couleur au survol et au focus.
 * Le nom du partenaire est le texte alternatif de son logo ; avec `href`, le
 * logo est un lien vers son site. `height` règle la hauteur d'un logo, en px.
 */
function Partenaires({
  title = "Ils me font confiance",
  items = [],
  className,
  ...rest
}) {
  const id = React.useId();
  if (!items || !items.length) return null;
  return h("div", Object.assign({
    className: cx("yk-partners", className)
  }, rest), title ? h("p", {
    id,
    className: "yk-kicker yk-partners__title"
  }, title) : null, h("ul", {
    className: "yk-partners__list",
    "aria-labelledby": title ? id : undefined
  }, items.map((p, i) => {
    const logo = h("img", {
      className: "yk-partners__logo",
      src: p.src,
      alt: p.name,
      height: p.height
    });
    return h("li", {
      key: i,
      className: "yk-partners__item",
      "data-state": p.state
    }, p.href ? h("a", {
      className: "yk-partners__link",
      href: p.href
    }, logo) : logo);
  })));
}
Object.assign(__ds_scope, { Partenaires });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Partenaires", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Partenaires } = __ds_scope;
