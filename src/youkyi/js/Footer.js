import * as React from 'react';
import { Lockup } from './Lockup.js';
import { ThemeSwitch } from './ThemeSwitch.js';
const __ds_ns = {__errors: []};
const __ds_scope = { Lockup, ThemeSwitch };
// Footer
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
const COLONNES = [{
  title: "Offres",
  links: ["Infogérance", "Audit et durcissement", "Aux côtés de votre équipe"]
}, {
  title: "Ressources",
  links: ["Journal", "Références"]
}, {
  title: "Informations",
  links: ["Contact", "Mentions légales"]
}];
/**
 * Pied de site. Habillage mince de `.yk-site-footer` : clair, sans slogan.
 * Le nom, une ligne qui décrit le métier, des colonnes de liens, la mention
 * légale.
 */
function Footer({
  columns = COLONNES,
  baseline = "Administrateur systèmes, réseaux & cyber, indépendant.",
  legal = "AGASSEAU Alexandre (YouKyi) · EI · SIRET [N°]",
  site = "youkyi.fr",
  appearance = true,
  className,
  ...rest
}) {
  return h("footer", Object.assign({
    className: cx("yk-site-footer", className)
  }, rest), h("div", {
    className: "yk-site-footer__top"
  }, h("div", {
    className: "yk-site-footer__brand"
  }, h(__ds_scope.Lockup, null), baseline ? h("p", {
    className: "yk-site-footer__baseline"
  }, baseline) : null, appearance ? h(__ds_scope.ThemeSwitch, {
    className: "yk-site-footer__appearance", sweep: true
  }) : null), h("nav", {
    className: "yk-site-footer__cols",
    "aria-label": (document.documentElement.lang === "en" ? "Site map" : "Plan du site")
  }, columns.map((c, i) => h("div", {
    key: i
  }, h("div", {
    className: "yk-kicker yk-site-footer__col-title"
  }, c.title), h("ul", {
    className: "yk-site-footer__links"
  }, c.links.map((l, j) => {
    const o = typeof l === "string" ? { label: l } : l;
    return h("li", { key: j }, h("a", {
      className: "yk-site-footer__link",
      href: o.href || "#",
      "data-state": o.state
    }, o.label));
  })))))), h("div", {
    className: "yk-site-footer__legal"
  }, h("span", null, legal), h("span", null, site)));
}
Object.assign(__ds_scope, { Footer });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Footer", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Footer } = __ds_scope;
