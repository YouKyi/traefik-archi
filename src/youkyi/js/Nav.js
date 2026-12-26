import * as React from 'react';
import { Lockup } from './Lockup.js';
import { attachNav } from './navigation.js';
const __ds_ns = {__errors: []};
const __ds_scope = { Lockup };
// Nav
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
const LIENS = ["Infogérance", "Audit", "Journal", "Références"];
function Nav({
  items = LIENS,
  activeIndex,
  contact = "Contact",
  contactHref = "#",
  homeHref = "#",
  homeLabel,
  brand = true,
  menuLabel = "Menu",
  menuTrigger,
  openOnHover = false,
  compact = false,
  glass = false,
  sticky = false,
  defaultOpen = false,
  className,
  children,
  ...rest
}) {
  const id = React.useId();
  const element = React.useRef(null);
  React.useLayoutEffect(() => attachNav(element.current, {tooltips:false}),
    [sticky, Boolean(menuTrigger), menuLabel]);
  const logo = brand ? h("a", {
    className: "yk-nav__brand",
    href: homeHref,
    // Le nom commence par le texte affiché du logo (WCAG 2.5.3) : préfixer un libellé qui l'omet.
    "aria-label": !homeLabel?.trim() ? (rest.lang === "en" ? "youkyi, home" : "youkyi, accueil")
      : /^youkyi/i.test(homeLabel.trim()) ? homeLabel.trim() : "youkyi, " + homeLabel.trim()
  }, h(__ds_scope.Lockup, null)) : null;
  const nav = h("nav", Object.assign({
    className: cx("yk-nav", compact && "yk-nav--compact", glass && "yk-nav--glass", className),
    "aria-label": rest.lang === "en" ? "Main navigation" : "Menu principal",
    ref: element,
    "data-yk-nav": "",
    "data-yk-hover": openOnHover ? "" : undefined
  }, rest), menuTrigger ? h("div", { className: "yk-nav__start" }, menuTrigger, logo) : logo,
  menuTrigger ? null : h("button", {
    type: "button",
    className: "yk-btn yk-btn--secondary yk-nav__toggle",
    hidden: true,
    "aria-expanded": defaultOpen,
    "aria-controls": id,
    "data-yk-label": menuLabel
  }, menuLabel), h("ul", {
    id,
    className: "yk-nav__list"
  }, items.map((it, i) => {
    const o = typeof it === "string" ? { label: it } : it;
    if (o.group) {
      if (items[i - 1]?.group === o.group) return null;
      const panelId = id + "-group-" + i;
      const links = [];
      for (let j = i; items[j]?.group === o.group; j++) {
        const link = items[j];
        // Filet décoratif : une liste de liens n'admet que des éléments de liste, sans rôle separator.
        if (link.separator && j > i) links.push(h("li", { key: j + "-sep", className: "yk-menu__sep", "aria-hidden": "true" }));
        links.push(h("li", { key: j }, h("a", {
          href: link.href || "#",
          className: "yk-menu__item",
          "aria-current": j === activeIndex ? "page" : undefined
        }, link.icon ? h("span", { className: "yk-menu__icon", "aria-hidden": "true" }, link.icon) : null,
        h("span", { className: "yk-menu__label" }, link.label))));
      }
      return h("li", { key: i }, h("div", { className: "yk-menu yk-nav__group" },
        h("button", {
          type: "button", className: "yk-nav__link yk-menu__trigger",
          "aria-expanded": false, "aria-controls": panelId, "data-state": o.state
        }, o.group, h("svg", {
          className: "yk-menu__chevron", viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false"
        }, h("path", { d: "m6 9 6 6 6-6" }))),
        h("ul", { id: panelId, className: "yk-menu__list" }, links)));
    }
    return h("li", { key: i }, h("a", {
      className: "yk-nav__link",
      href: o.href || "#",
      "aria-current": i === activeIndex ? "page" : undefined,
      "data-state": o.state
    }, o.label));
  }), contact ? h("li", null, h("a", {
    className: "yk-nav__link yk-nav__link--contact",
    href: contactHref,
    "aria-current": activeIndex === items.length ? "page" : undefined
  }, contact)) : null), children && h("div", { className: "yk-nav__actions" }, children));
  return sticky ? h("header", { className: "yk-nav-frame yk-container" }, nav) : nav;
}
Object.assign(__ds_scope, { Nav });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Nav", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Nav } = __ds_scope;
