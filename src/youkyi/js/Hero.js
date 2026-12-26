import * as React from 'react';
import { Partenaires } from './Partenaires.js';
const __ds_ns = {__errors: []};
const __ds_scope = { Partenaires };
// Hero
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
const POINTS = [{
  label: "Réactivité",
  text: "Des délais d'intervention écrits au contrat."
}, {
  label: "Proximité",
  text: "Un seul interlocuteur, nommé, joignable directement."
}, {
  label: "Sécurité comprise",
  text: "Audit de départ, durcissement, contrôle."
}];
/**
 * Haut de page. Habillage mince de `.yk-hero` : du texte, posé sous la
 * barre `Nav`. Les deux actions sont des liens habillés en boutons de la
 * famille Action (`yk-btn yk-btn--primary`, `yk-btn yk-btn--secondary`).
 * Sous les arguments, `partners` pose la rangée de logos `Partenaires`.
 */
function Hero({
  title = "Infogérance, infrastructure et sécurité.",
  lead = "Administrateur systèmes, réseaux & cyber indépendant. Je prends en charge votre infra et sa sécurité, seul ou aux côtés de votre équipe.",
  primary = "Me contacter",
  primaryHref = "#",
  secondary = "Voir le contrat mensuel",
  secondaryHref = "#",
  points = POINTS,
  reference,
  partners,
  className,
  ...rest
}) {
  return h("section", Object.assign({
    className: cx("yk-hero", className)
  }, rest), h("h1", {
    className: "yk-hero__title"
  }, title), lead ? h("p", {
    className: "yk-hero__lead"
  }, lead) : null, primary || secondary ? h("div", {
    className: "yk-hero__actions"
  }, primary ? h("a", {
    className: "yk-btn yk-btn--primary",
    href: primaryHref
  }, primary) : null, secondary ? h("a", {
    className: "yk-btn yk-btn--secondary",
    href: secondaryHref
  }, secondary) : null) : null, points && points.length ? h("ul", {
    className: "yk-hero__points"
  }, points.map((p, i) => h("li", {
    key: i
  }, h("div", {
    className: "yk-kicker"
  }, p.label), h("p", {
    className: "yk-hero__point-text"
  }, p.text)))) : null, reference ? h("p", {
    className: "yk-hero__reference"
  }, reference) : null, partners && partners.items && partners.items.length ? h(__ds_scope.Partenaires, Object.assign({}, partners, {
    className: cx("yk-hero__partners", partners.className)
  })) : null);
}
Object.assign(__ds_scope, { Hero });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Hero", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Hero } = __ds_scope;
