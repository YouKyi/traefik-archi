/*
 * youkyi.fr · thème · fichier VERSIONNÉ par ce site, recopié au build par youkyi.fr/docs
 * (même origine : localStorage est partagé, donc le contrat aussi).
 *
 * Contrat de `ThemeSwitch` :
 *   Clé          localStorage['yk-theme']
 *   Valeurs      'clair' | 'sombre' | absent      (absent = Système)
 *   Effet DOM    data-theme="clair"|"sombre" sur <html> ; Système retire l'attribut et
 *                les tokens suivent prefers-color-scheme. Aucune classe.
 *   Contrôle     fieldset[data-theme-switch] du pied de page : trois radios
 *                (systeme, clair, sombre), posé `hidden` et révélé ici.
 *
 * Migration : l'ancienne clé `yk-cristal-theme` ('dark' | 'light' | 'auto') est lue une
 * fois, recopiée dans `yk-theme`, puis supprimée. Personne ne perd sa préférence.
 *
 * `window.ykTheme` reste pour apps/tools, dont l'en-tête garde un <select> aux valeurs
 * historiques ('auto' | 'light' | 'dark') : preference() et definir() traduisent.
 *
 * Chargé en script EXTERNE ET BLOQUANT dans le <head>, avant les feuilles : c'est le
 * « script de tête » de la fiche ThemeSwitch. La CSP (`script-src 'self'`) interdit
 * l'inline. Syntaxe sans compilation : servi tel quel depuis public/.
 */
(function () {
  var CLE = 'yk-theme';
  var ANCIENNE = 'yk-cristal-theme';
  var racine = document.documentElement;

  function stockage() {
    try {
      return window.localStorage;
    } catch (e) {
      // Navigation privée ou stockage bloqué : la page suit l'appareil.
      return null;
    }
  }

  function migrer(ls) {
    try {
      var ancien = ls.getItem(ANCIENNE);
      if (ancien === null) return;
      if (ls.getItem(CLE) === null && (ancien === 'dark' || ancien === 'light')) {
        ls.setItem(CLE, ancien === 'dark' ? 'sombre' : 'clair');
      }
      ls.removeItem(ANCIENNE);
    } catch (e) {
      // Écriture refusée : l'ancienne clé reste, la migration se refera plus tard.
    }
  }

  function choix() {
    var ls = stockage();
    try {
      var t = ls && ls.getItem(CLE);
      return t === 'clair' || t === 'sombre' ? t : 'systeme';
    } catch (e) {
      return 'systeme';
    }
  }

  function appliquer() {
    var c = choix();
    if (c === 'systeme') racine.removeAttribute('data-theme');
    else racine.setAttribute('data-theme', c);
    return c;
  }

  // Accepte le vocabulaire de ThemeSwitch et l'ancien ('auto', 'light', 'dark').
  function definir(valeur) {
    var v = { auto: 'systeme', light: 'clair', dark: 'sombre' }[valeur] || valeur;
    var fixe = v === 'clair' || v === 'sombre';
    try {
      var ls = stockage();
      if (fixe) ls.setItem(CLE, v);
      else ls.removeItem(CLE);
    } catch (e) {
      // Stockage refusé : le choix vaut pour la page, posé sur la racine sans être gardé.
      if (fixe) racine.setAttribute('data-theme', v);
      else racine.removeAttribute('data-theme');
      return fixe ? v : 'systeme';
    }
    return appliquer();
  }

  var ls = stockage();
  if (ls) migrer(ls);
  appliquer();

  window.ykTheme = {
    cle: CLE,
    choix: choix,
    definir: definir,
    appliquer: appliquer,
    preference: function () {
      return { systeme: 'auto', clair: 'light', sombre: 'dark' }[choix()];
    },
  };

  // ---------- ThemeSwitch : posé `hidden` dans le pied, révélé et câblé ici ----------
  function refleter() {
    var c = choix();
    var groupes = document.querySelectorAll('[data-theme-switch]');
    for (var i = 0; i < groupes.length; i++) {
      groupes[i].hidden = false;
      var radio = groupes[i].querySelector('input[value="' + c + '"]');
      if (radio) radio.checked = true;
    }
  }

  document.addEventListener('change', function (evenement) {
    var cible = evenement.target;
    if (!cible || typeof cible.closest !== 'function' || !cible.closest('[data-theme-switch]')) return;
    definir(cible.value);
  });

  // Un autre onglet a changé le choix : la page suit.
  window.addEventListener('storage', function (evenement) {
    if (evenement.key === CLE) {
      appliquer();
      refleter();
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refleter);
  else refleter();
})();
