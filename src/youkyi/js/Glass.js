const __ds_ns = {__errors: []};
const __ds_scope = {  };
// Catalogue : les thèmes d'aperçu « clair-verre » et « sombre-verre » posent la matière yk-glass sur la page,
// puis rendent le thème de base, que lisent les styles et les composants. Une page qui pose yk-glass elle-même garde sa classe.
// Limite : suppose que le catalogue écrit data-theme sur <html> sans relire l'attribut.
try { (() => {
  if (typeof document === "undefined" || typeof MutationObserver !== "function") return;
  let racine, posee = false;
  const observateur = new MutationObserver(suivre);
  function suivre() {
    const theme = racine.getAttribute('data-theme') || '';
    if (theme.endsWith('-verre')) {
      if (!racine.classList.contains('yk-glass')) { racine.classList.add('yk-glass'); posee = true; }
      racine.setAttribute('data-theme', theme.slice(0, -6));
      observateur.takeRecords();  // ne pas relire sa propre écriture
    } else if (posee) {
      racine.classList.remove('yk-glass');
      posee = false;
    }
  }
  function demarrer() {
    racine = document.documentElement;
    suivre();
    observateur.observe(racine, { attributes: true, attributeFilter: ['data-theme'] });
  }
  // Un script évalué avant <html> attend le document.
  if (document.documentElement) demarrer(); else document.addEventListener('DOMContentLoaded', demarrer, { once: true });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Glass", error: String((e && e.message) || e) }); }

// Les reflets restent fixes sans pointeur fin ou si le mouvement est réduit.
try { (() => {
  function eclairer(e, el, cible = el) {
    const zone = el.getBoundingClientRect();
    if (!zone.width || !zone.height) return;
    cible.style.setProperty('--yk-lumiere-x', (e.clientX - zone.left) / zone.width * 100 + '%');
    cible.style.setProperty('--yk-lumiere-y', (e.clientY - zone.top) / zone.height * 100 + '%');
  }
  const cibles = '.yk-upload__zone:has(:enabled), .yk-segmented__option, .yk-badge, .yk-callout, .yk-alert, .yk-banner, .yk-btn, .yk-filters__option, .yk-check, .yk-switch';
  const commandes = cibles + ', .yk-nav, .yk-field__box, .yk-pagination__page';
  function eclairerCommande(e, el, cible = el) {
    const face = el.querySelector('.yk-switch__track:hover, .yk-check__box:hover');
    eclairer(e, face || el, cible);
  }
  if (typeof document === "undefined" || typeof matchMedia !== "function") return;
  const suivre = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  document.addEventListener('pointermove', e => {
    if (!suivre.matches || e.pointerType === 'touch' || !e.target.closest?.('.yk-glass')) return;
    const surface = e.target.closest('.yk-glass :is(.yk-card, .yk-offer, .yk-article, .yk-stat, .yk-cta, .yk-contact, .yk-offer-factors, .yk-status, .yk-datatable:not(.yk-datatable--bare), .yk-toc--inline, .yk-diff, .yk-log)');
    if (surface) eclairer(e, surface);
    const commande = e.target.closest(commandes);
    if (commande?.closest('.yk-glass')) eclairerCommande(e, commande);
  });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Glass", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export {};
