import * as React from 'react';
import { Button, HoldButton } from './Button.js';
import { Badge } from './Badge.js';
import { Select } from './Select.js';
import { ButtonGroup, SegmentedControl } from './ButtonGroup.js';
const __ds_ns = {__errors: []};
const __ds_scope = { Button, HoldButton, Badge, Select, ButtonGroup, SegmentedControl };
// Schema
try { (() => {
const cx = (...a) => a.filter(Boolean).join(" ");
const h = React.createElement;
const icone = (...traces) => h("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", focusable: "false" }, traces.map(d => h("path", { key: d, d })));
const ICONES = {
  suivre: icone("M5 12h14", "m13 6 6 6-6 6"), lire: icone("M7 5v14l11-7z"), pause: icone("M8 5v14", "M16 5v14"),
  revoir: icone("M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", "M3 3v5h5"),
  lock: icone("M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z", "M7 11V7a5 5 0 0 1 10 0v4"),
  risk: icone("m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3", "M12 9v4", "M12 17h.01"),
  verified: icone("M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0", "m9 12 2 2 4-4")
};
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const temps = ms => ms >= 1000 ? new Intl.NumberFormat((document.documentElement.lang === "en" ? "en-GB" : "fr-FR"), { maximumFractionDigits: 1 }).format(ms / 1000) + "\u00A0s" : ms + "\u00A0ms";
const unique = l => [...new Set(l)];

/* ── Le dessin ── Une boîte est un rectangle { l, r, t, b } mesuré dans la page, un lien une
   suite de points à angle droit. BORD et TITRE, le tour d'une zone, sont aussi dans la feuille. */
const PAS = 3, COIN = 12, TRONC = 22, BORD = 20, TITRE = 40, POINTE = 9;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const vers = (a, b, s) => { const n = dist(a, b) || 1; return [a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n]; };
const ecrit = p => p[0].toFixed(1) + " " + p[1].toFixed(1);

/* Le tracé aux coins arrondis, et un point tous les 3 px : le chemin du signal. */
function arrondir(coins) {
  const c = coins.filter((p, i) => !i || dist(p, coins[i - 1]) > .5), points = [c[0]];
  let ici = c[0], d = "M" + ecrit(ici);
  const droit = b => {
    for (let s = PAS, n = dist(ici, b); s < n; s += PAS) points.push(vers(ici, b, s));
    points.push(b); ici = b; d += "L" + ecrit(b);
  };
  for (let i = 1; i < c.length - 1; i++) {
    const a = c[i], r = Math.min(COIN, dist(c[i - 1], a) / 2, dist(a, c[i + 1]) / 2), entree = vers(a, c[i - 1], r), sortie = vers(a, c[i + 1], r);
    droit(entree);
    for (const t of [.2, .4, .6, .8, 1]) points.push([0, 1].map(k => (1 - t) * (1 - t) * entree[k] + 2 * t * (1 - t) * a[k] + t * t * sortie[k]));
    ici = sortie; d += "Q" + ecrit(a) + " " + ecrit(sortie);
  }
  droit(c[c.length - 1]);
  return { d, points };
}
/* Le bout de chemin déjà parcouru. Un trou, le temps de traverser une boîte, lève le trait. */
const enTrait = points => points.reduce(([d, leve], p) => p ? [d + (leve ? "M" : "L") + ecrit(p), false] : [d, true], ["", true])[0];

/* En colonne, deux boîtes voisines se relient tout droit. Les autres liens passent par une voie,
   à gauche ; ceux qui ont le même départ la partagent. Rend la voie de chacun, et leur nombre. */
function voies(noeuds, liens) {
  const rang = id => noeuds.findIndex(n => n.id === id), groupes = {}, prises = [], sur = {};
  for (const l of liens) {
    const [haut, bas] = [rang(l.from), rang(l.to)].sort((a, b) => a - b), g = groupes[l.from + (l.type || "")] ??= { liens: [], loin: false, haut, bas };
    g.liens.push(l.id); g.loin ||= bas - haut > 1; g.haut = Math.min(g.haut, haut); g.bas = Math.max(g.bas, bas);
  }
  for (const g of Object.values(groupes).filter(g => g.loin).sort((a, b) => a.bas - a.haut - (b.bas - b.haut))) {
    let v = prises.findIndex(p => p.every(q => g.haut >= q.bas || q.haut >= g.bas));
    if (v < 0) v = prises.push([]) - 1;
    prises[v].push(g);
    for (const id of g.liens) sur[id] = v;
  }
  return { sur, nombre: prises.length };
}

/* Tous les liens et toutes les zones, d'après la place des boîtes. En ligne et en étages, c'est la
   même grille tournée d'un quart de tour : `u` suit le sens de lecture, `v` le traverse.
   ponytail: un lien ne contourne une boîte que par `via` ; dans une même colonne, il relie deux voisines. */
function tracer({ mode, R, noeuds, liens, zones, rails, largeur }) {
  const ligne = mode === "row", colonne = mode === "column", rendre = (u, v) => ligne ? [u, v] : [v, u];
  const lire = id => { const { l, r, t, b } = R[id]; return ligne ? { u0: l, u1: r, v0: t, v1: b } : { u0: t, u1: b, v0: l, v1: r }; };
  const zone = id => zones.find(z => z.nodes.includes(id)), milieu = r => (r.v0 + r.v1) / 2;
  const entree = z => Math.min(...z.nodes.filter(id => R[id]).map(id => lire(id).u0)) - (ligne ? BORD : TITRE);
  const chemin = (de, a, l, [pa, pb]) => {
    const x = lire(de), y = lire(a), fait = (coins, mot, place) => ({ coins: coins.map(p => rendre(...p)), mot: rendre(...mot), place });
    if (y.u1 < x.u0) { const t = chemin(a, de, l, [pb, pa]); return Object.assign(t, { coins: t.coins.reverse() }); }
    if (y.u0 <= x.u1) {
      const u = (Math.max(x.u0, y.u0) + Math.min(x.u1, y.u1)) / 2, [p, q] = y.v0 >= x.v1 ? [x.v1, y.v0] : [x.v0, y.v1];
      return fait([[u, p], [u, q]], [u, (p + q) / 2], ligne ? undefined : Math.abs(q - p));
    }
    // Le mot se place entre la sortie de la boîte et l'entrée de la zone d'arrivée.
    const va = milieu(x) + pa, vb = milieu(y) + pb, z = zone(a), seuil = z && z !== zone(de) ? entree(z) : null, bord = seuil ?? y.u0 - 6;
    if (l.via) {
      const voisine = noeuds.find(n => n.place[1] === l.via && !n.place[2] && R[n.id]), v = voisine ? milieu(lire(voisine.id)) : va, t1 = x.u1 + TRONC, t2 = y.u0 - TRONC, debut = seuil ?? t1;
      return fait([[x.u1, va], [t1, va], [t1, v], [t2, v], [t2, vb], [y.u0, vb]], [(debut + t2) / 2, v], ligne ? t2 - debut - 24 : undefined);
    }
    // Deux liens qui partent de la même boîte partagent le même tronc.
    const tronc = liens.some(o => o.from === de && o.to !== a && lire(o.to).u0 > x.u1), t = tronc ? x.u1 + TRONC : y.u0 - TRONC;
    if (Math.abs(va - vb) < 1) { const debut = tronc ? t : x.u1; return fait([[x.u1, va], [y.u0, vb]], [(debut + bord) / 2, va], ligne ? bord - debut - 8 : undefined); }
    return fait([[x.u1, va], [t, va], [t, vb], [y.u0, vb]], tronc ? [(t + bord) / 2, vb] : [(x.u1 + t) / 2, va], ligne ? (tronc ? bord - t : t - x.u1) - 8 : undefined);
  };
  const descendre = l => {
    const a = R[l.from], b = R[l.to], v = rails.sur[l.id], y = r => (r.t + r.b) / 2;
    if (v === undefined) { const u = a.l + 32, bas = b.t > a.b; return { coins: [[u, bas ? a.b : a.t], [u, bas ? b.t : b.b]] }; }
    const u = a.l - 12 - v * 10;
    return { coins: [[a.l, y(a)], [u, y(a)], [u, y(b)], [b.l, y(b)]] };
  };
  return {
    liens: Object.fromEntries(liens.map(l => {
      const { coins, mot, place } = colonne ? descendre(l) : chemin(l.from, l.to, l, l.port || [0, 0]);
      const bout = coins[coins.length - 1], pied = vers(bout, coins[coins.length - 2], POINTE), [dx, dy] = [0, 1].map(k => (bout[k] - pied[k]) / 2);
      return [l.id, { mot, place, port: coins[0], points: arrondir(coins).points, d: arrondir([...coins.slice(0, -1), pied]).d,
        pointe: "M" + ecrit(vers(bout, pied, 1)) + "L" + ecrit([pied[0] - dy, pied[1] + dx]) + "L" + ecrit([pied[0] + dy, pied[1] - dx]) + "Z" }];
    })),
    zones: zones.filter(z => z.nodes.some(id => R[id])).map(z => {
      const r = z.nodes.map(id => R[id]).filter(Boolean), left = colonne ? 0 : Math.min(...r.map(x => x.l)) - BORD, top = Math.min(...r.map(x => x.t)) - TITRE;
      return { nom: z.name, place: { left, top, width: (colonne ? largeur : Math.max(...r.map(x => x.r)) + BORD) - left, height: Math.max(...r.map(x => x.b)) + (colonne ? 14 : BORD) - top } };
    })
  };
}

/* Sur papier, la page change de largeur sans prévenir personne : on se mesure juste avant. Un magasin
   externe, parce que React applique ses changements tout de suite ; un état arriverait après l'impression. */
let surPapier = false;
const papier = {
  suivre: prevenir => {
    const noter = e => { surPapier = e.type === "beforeprint"; prevenir(); };
    addEventListener("beforeprint", noter); addEventListener("afterprint", noter);
    return () => { removeEventListener("beforeprint", noter); removeEventListener("afterprint", noter); };
  },
  lire: () => surPapier
};

/* ── L'allure ── Un aller dure de 0,5 à 1,2 s selon sa longueur ; le temps mesuré se passe à
   l'arrêt, chez celui qui travaille ; puis il faut laisser lire la phrase. */
const ALLER = px => Math.min(1200, 420 + px * 1.5), TRAVAIL = ms => Math.min(900, 220 + ms * 8), LIRE = texte => 420 + texte.length * 8, DEPART = 420, SILENCE = 520;
const POINTS = [[5.5, 1], [4.8, .85], [4.1, .7], [3.4, .55], [2.8, .42], [2.2, .3], [1.6, .2]], ECART = 3, TROU = 12;
const doux = t => (1 - Math.cos(Math.PI * t)) / 2;
const REPOS = { rang: 0, sens: null, ici: null, vus: [], suivis: [], fini: false, pose: true };
/* Où l'on en est une fois `k` étapes faites. */
function apres(trajet, lien, k) {
  const suivis = trajet.steps.slice(0, k).filter(e => !e.skipped).flatMap(e => e.links);
  return Object.assign({}, REPOS, { rang: k, suivis: unique(suivis), fini: k >= trajet.steps.length,
    vus: unique([lien(trajet.steps[0].links[0]).from, ...suivis.flatMap(id => [lien(id).from, lien(id).to])]) });
}

/**
 * Un schéma technique : des boîtes, des liens et des trajets en entrée. Il se range tout seul
 * (en ligne, en étages, en colonne) d'après la largeur de son conteneur. Un trajet choisi se
 * suit pas à pas, à l'aller et au retour ; il se met en pause, se saute, se revoit par étape.
 */
function Schema({ label, nodes, links, zones = [], routes = [], views, viewLabel = (document.documentElement.lang === "en" ? "State" : "État"), defaultView, defaultRoute, className, ...rest }) {
  const [vue, voir] = React.useState(defaultView ?? (views && views[0].value));
  const [suivi, suivre] = React.useState(defaultRoute ? { id: defaultRoute, joue: false } : null); // { id, joue, de, seul } : à partir de l'étape `de`, et elle seule
  const la = o => !o.view || [].concat(o.view).includes(vue), N = nodes.filter(la), L = links.filter(la), T = routes.filter(la);
  const lien = id => L.find(l => l.id === id), nom = id => nodes.find(n => n.id === id).name;
  const trajet = suivi && (T.find(t => t.id === suivi.id) || T[0]), etapes = trajet ? trajet.steps : [];
  const [jeu, jouer] = React.useState(() => trajet ? apres(trajet, lien, etapes.length) : REPOS);
  const [mode, ranger] = React.useState("row"), [plan, poser] = React.useState(null);
  const [touchee, toucher] = React.useState(null), [visee, viser] = React.useState(null), [pause, figer] = React.useState(false);
  const racine = React.useRef(null), toile = React.useRef(null), boites = React.useRef({}), signal = React.useRef(null), trait = React.useRef(null), liste = React.useRef(null), lecteur = React.useRef(null);
  const mesure = React.useRef(null), mesurer = React.useRef(null), course = React.useRef(0), garder = React.useRef(false), arret = React.useRef(false), id = React.useId();
  arret.current = pause;
  const imprime = React.useSyncExternalStore(papier.suivre, papier.lire, () => false);
  const colonnes = Math.max(...nodes.map(n => n.place[0])), rangees = Math.max(...nodes.map(n => n.place[1] + (n.place[2] || 1) - 1));
  const colonneDe = x => nodes.find(n => n.id === x).place[0], cote = links.some(l => colonneDe(l.from) === colonneDe(l.to));
  const dedans = x => zones.some(z => z.nodes.includes(x)), rails = voies(N, L);

  // La place réelle des boîtes commande les tracés. Rien ne bouge si rien n'a changé.
  mesurer.current = () => {
    const place = racine.current.clientWidth;
    const voulu = place >= colonnes * 180 + (colonnes - 1) * 112 ? "row" : place >= rangees * 165 + (rangees - 1) * (cote ? 100 : 16) + (zones.length ? 2 * BORD : 0) ? "stack" : "column";
    if (voulu !== mode) { ranger(voulu); return; }
    const R = Object.fromEntries(N.map(({ id: x }) => { const e = boites.current[x]; return [x, { l: e.offsetLeft, r: e.offsetLeft + e.offsetWidth, t: e.offsetTop, b: e.offsetTop + e.offsetHeight }]; }));
    const largeur = toile.current.clientWidth, cle = JSON.stringify([mode, largeur, toile.current.clientHeight, R, L]);
    if (mesure.current?.cle !== cle) poser(mesure.current = Object.assign({ cle, R, largeur }, tracer({ mode, R, noeuds: N, liens: L, zones, rails, largeur })));
  };
  React.useLayoutEffect(() => mesurer.current());
  React.useLayoutEffect(() => {
    const o = new ResizeObserver(() => mesurer.current());
    o.observe(racine.current); o.observe(toile.current);
    return () => o.disconnect();
  }, []);

  // Où mène une étape, et son chemin : ses liens bout à bout, avec le rang où chaque boîte est atteinte.
  const bout = (e, depuis) => e.links.reduce((ou, x) => lien(x).from === ou ? lien(x).to : lien(x).from, depuis);
  const parcours = (e, depuis, retour) => {
    let ou = depuis; const points = [], haltes = [];
    for (const x of e.links) {
      const p = mesure.current.liens[x].points;
      if (points.length) points.push(...Array(TROU).fill(null));
      points.push(...(lien(x).from === ou ? p : [...p].reverse()));
      ou = bout({ links: [x] }, ou); haltes.push([points.length - 1, ou]);
    }
    if (!retour) return { points, haltes };
    const n = points.length - 1, boites = [depuis, ...haltes.map(x => x[1])].slice(0, -1).reverse();
    return { points: points.reverse(), haltes: boites.map((x, k) => [k === boites.length - 1 ? n : n - haltes[boites.length - 2 - k][0], x]) };
  };

  // Avant la peinture : l'écran ne montre jamais l'état d'avant le clic.
  React.useLayoutEffect(() => {
    const n = ++course.current, vivant = () => course.current === n;
    const cacher = () => { for (const c of signal.current.children) c.style.opacity = 0; trait.current.setAttribute("d", ""); };
    cacher(); figer(false);
    if (!trajet) { jouer(REPOS); return undefined; }
    // Quand un bouton du lecteur disparaît, le clavier reste dans le lecteur.
    const arreter = etat => { garder.current = !!lecteur.current?.contains(document.activeElement); jouer(etat); };
    const debut = suivi.de || 0; let limite = suivi.seul ? debut + 1 : etapes.length;
    while (etapes[limite]?.skipped) limite++;
    if (!suivi.joue || calme()) { arreter(apres(trajet, lien, suivi.joue ? limite : etapes.length)); return undefined; }

    // Une horloge qui s'arrête avec la pause, et quand l'onglet est caché.
    let avancer = null;
    const passer = (ms, faire) => new Promise(rendre => {
      let fait = 0, avant;
      const pas = t => {
        if (!vivant()) { rendre(); return; }
        if (avant !== undefined && !arret.current) { const d = Math.min(64, t - avant); fait += d; avancer?.(d); }
        avant = t;
        const k = Math.min(1, fait / ms);
        faire?.(k);
        if (k < 1) requestAnimationFrame(pas); else rendre();
      };
      requestAnimationFrame(pas);
    });
    // Sept points qui se suivent le long du chemin ; chaque boîte s'allume quand la tête y arrive.
    const bouger = (e, depuis, retour, duree) => {
      let vu = null, c, halte = 0;
      return passer(duree, k => {
        if (vu !== mesure.current) { vu = mesure.current; c = parcours(e, depuis, retour); }
        const m = c.points.length - 1, tete = Math.round(doux(k) * (m + POINTS.length * ECART));
        POINTS.forEach(([, opacite], j) => {
          const r = tete - j * ECART, p = r >= 0 && r <= m ? c.points[r] : null, point = signal.current.children[j];
          point.style.opacity = p ? opacite : 0;
          if (p) { point.setAttribute("cx", p[0]); point.setAttribute("cy", p[1]); }
        });
        while (halte < c.haltes.length && tete >= c.haltes[halte][0]) { const ici = c.haltes[halte++][1]; jouer(j => Object.assign({}, j, { ici, vus: unique([...j.vus, ici]) })); }
        if (!retour) trait.current.setAttribute("d", enTrait(c.points.slice(0, tete + 1)));
      });
    };
    (async () => {
      const connus = new Set(), noter = plus => jouer(j => Object.assign({}, j, plus));
      let ou = etapes.slice(0, debut).reduce((x, e) => e.back || e.skipped ? x : bout(e, x), lien(etapes[0].links[0]).from);
      jouer(Object.assign(apres(trajet, lien, debut), { ici: ou, fini: false, pose: false }));
      await passer(DEPART);
      for (let i = debut; i < limite && vivant(); i++) {
        const e = etapes[i], barre = liste.current?.children[i];
        if (e.skipped) { noter({ rang: i + 1 }); continue; }
        // Un chemin déjà pris se refait un peu plus vite.
        const route = e.links.join(), aller = ALLER(e.links.reduce((s, x) => s + mesure.current.liens[x].points.length * PAS, 0)) * (connus.has(route) ? .8 : 1), travail = e.back ? TRAVAIL(e.ms || 0) : 0;
        const total = e.tries ? e.tries * (aller + SILENCE) : aller * (e.back ? 2 : 1) + travail;
        connus.add(route);
        let ecoule = 0;
        avancer = d => barre?.style.setProperty("--yk-schema-part", Math.min(1, (ecoule += d) / total).toFixed(4));
        avancer(0); noter({ sens: "aller", ici: null });
        for (let k = 0; k < (e.tries || 1) && vivant(); k++) { await bouger(e, ou, false, aller); if (e.tries) await passer(SILENCE); }
        if (!vivant()) return;
        jouer(j => Object.assign({}, j, { suivis: unique([...j.suivis, ...e.links]) }));
        trait.current.setAttribute("d", "");
        if (e.back) {
          await passer(travail); if (!vivant()) return;
          noter({ sens: "retour", ici: null });
          await bouger(e, ou, true, aller);
        } else ou = bout(e, ou);
        if (!vivant()) return;
        avancer = null; noter({ rang: i + 1, sens: null });
        if (!suivi.seul) await passer(LIRE(e.text));
      }
      if (vivant()) { cacher(); arreter(apres(trajet, lien, limite)); }
    })();
    return () => { course.current++; };
  }, [suivi, vue]);
  React.useLayoutEffect(() => {
    if (!garder.current || !jeu.pose) return;
    garder.current = false;
    if (!lecteur.current?.contains(document.activeElement)) lecteur.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [jeu]);
  React.useEffect(() => {
    if (!touchee) return undefined;
    const dehors = e => { if (!e.target.closest?.(".yk-schema__node, .yk-schema__note")) toucher(null); }, echap = e => { if (e.key === "Escape") toucher(null); };
    document.addEventListener("pointerdown", dehors); document.addEventListener("keydown", echap);
    return () => { document.removeEventListener("pointerdown", dehors); document.removeEventListener("keydown", echap); };
  }, [touchee]);

  const court = !!trajet && !jeu.pose, resultat = trajet && trajet.result, minute = etapes.some(e => e.ms != null), total = etapes.reduce((s, e) => s + (e.ms || 0), 0) || 1;
  const foyer = touchee || visee, lies = foyer ? L.filter(l => l.from === foyer || l.to === foyer) : [];
  const passee = etapes.slice(0, jeu.rang).filter(e => !e.skipped), marques = Object.assign({}, ...passee.map(e => e.marks)), chiffres = passee.filter(e => e.encrypted).flatMap(e => e.links);
  // La phrase d'une étape avec retour ne se dit qu'une fois la réponse en route.
  const sue = i => i < jeu.rang || i === jeu.rang && !!jeu.sens && (jeu.sens === "retour" || !etapes[i].back);
  const montree = jeu.sens ? jeu.rang : Math.max(0, jeu.rang - 1), dite = jeu.fini ? "fin" : montree + (sue(montree) || !etapes[montree]?.back ? "!" : "?");
  const phrases = !trajet ? [] : [...etapes.flatMap((e, i) => e.skipped ? [] : [...(e.back ? [[i + "?", e.name, Object.values(e.says || {})[0]?.[0] || e.text]] : []), [i + "!", e.name, e.text]]), ["fin", resultat.value, resultat.text]];
  // Ce que dit un lien : son protocole, puis le dernier message qui l'a traversé.
  const dit = l => etapes.slice(0, jeu.rang + 1).reduce((m, e, i) => {
    const d = !e.skipped && e.says?.[l.id];
    return !d ? m : i < jeu.rang || jeu.sens === "retour" ? [d[1], d[2]] : jeu.sens ? [d[0]] : m;
  }, [(l.type === "risk" ? (document.documentElement.lang === "en" ? "Risk · " : "Risque · ") : "") + l.label, l.type === "risk" ? "risk" : undefined]);
  const pale = l => foyer ? !lies.includes(l) : !!trajet && !jeu.suivis.includes(l.id) && !(jeu.sens && etapes[jeu.rang].links.includes(l.id));
  const oui = x => x ? "" : undefined;
  const lire = (de, seul) => { toucher(null); suivre({ id: trajet.id, joue: true, de, seul: seul || calme() }); };
  const changer = v => { voir(v); toucher(null); if (suivi) suivre({ id: suivi.id, joue: true }); };

  const mot = l => {
    const [texte, ton] = dit(l), t = plan?.liens[l.id], pose = mode !== "column" && t?.mot;
    return h("span", { key: l.id, className: "yk-schema__word", "data-type": l.type, "data-tone": ton, "data-dim": oui(pale(l)), "data-unplaced": oui(mode !== "column" && !pose), style: pose ? { left: t.mot[0], top: t.mot[1], maxWidth: t.place } : undefined },
      ton ? ICONES[ton] : null, h("span", { className: "yk-sr-only" }, (document.documentElement.lang === "en" ? "From " : "De ") + nom(l.from) + (document.documentElement.lang === "en" ? " to " : " à ") + nom(l.to) + (document.documentElement.lang === "en" ? ": " : "\u00A0: ")), h("span", { key: texte }, texte));
  };
  const premiere = Math.min(...nodes.filter(n => dedans(n.id)).map(n => n.place[0]));
  const boite = n => {
    const marque = marques[n.id], ouverte = touchee === n.id, r = ouverte && plan?.R[n.id];
    return h(React.Fragment, { key: n.id }, h(n.text ? "button" : "div", Object.assign({
      ref: e => { boites.current[n.id] = e; }, className: "yk-schema__node",
      "data-seen": oui(jeu.vus.includes(n.id)), "data-here": oui(jeu.ici === n.id), "data-tall": oui(n.place[2]), "data-entry": oui(dedans(n.id) && n.place[0] === premiere),
      "data-dim": oui(foyer ? n.id !== foyer && !lies.some(l => l.from === n.id || l.to === n.id) : trajet && !minute && !jeu.vus.includes(n.id)),
      onPointerEnter: e => { if (e.pointerType === "mouse" && !jeu.sens) viser(n.id); }, onPointerLeave: () => viser(null),
      style: { "--yk-schema-column": n.place[0], "--yk-schema-row": n.place[1], "--yk-schema-span": n.place[2] || 1 }
    }, n.text ? { type: "button", "aria-expanded": ouverte, "aria-controls": ouverte ? id : undefined, onClick: () => { toucher(ouverte ? null : n.id); if (court) figer(true); } } : null),
      n.icon ? h("span", { className: "yk-schema__picto", "aria-hidden": "true" }, n.icon) : null,
      h("span", { className: "yk-schema__name" }, h("b", null, n.name), n.detail ? h("small", null, n.detail) : null),
      marque ? h("span", { className: "yk-schema__mark", "data-tone": marque[0] }, ICONES[marque[0] === "risk" ? "risk" : "verified"], marque[1]) : null),
    r ? h("div", { id, className: "yk-popover__panel yk-schema__note", style: { left: Math.max(0, Math.min(r.l, plan.largeur - 280)), top: r.b + 8 } },
      h("p", null, n.text), n.outage ? h("p", null, h("b", null, (document.documentElement.lang === "en" ? "If it goes down" : "En cas de panne")), n.outage) : null) : null);
  };
  // En colonne, les mots se lisent entre les boîtes, juste avant celle où ils mènent.
  const enColonne = () => N.map((n, i) => {
    const avant = L.filter(l => Math.max(N.findIndex(x => x.id === l.from), N.findIndex(x => x.id === l.to)) === i);
    return h(React.Fragment, { key: n.id }, avant.length ? h("div", { className: "yk-schema__between", "data-straight": oui(avant.some(l => rails.sur[l.id] === undefined)), "data-entry": oui(dedans(n.id) && !(i && dedans(N[i - 1].id))) }, avant.map(mot)) : null, boite(n));
  });
  const etape = (e, i) => {
    const debut = etapes.slice(0, i).reduce((s, x) => s + (x.ms || 0), 0), faite = i < jeu.rang;
    return h("li", { key: trajet.id + vue + i, "aria-current": !jeu.fini && i === montree ? "step" : undefined, "data-done": oui(faite && !e.skipped), "data-running": oui(i === jeu.rang && jeu.sens), "data-known": oui(sue(i)), "data-risk": oui(e.risk || lien(e.links?.[0])?.type === "risk"), "data-skipped": oui(e.skipped) },
      e.skipped ? h("b", null, e.name) : h("button", { type: "button", className: "yk-schema__step", onClick: () => lire(i, true) }, ICONES.lire, h("span", { className: "yk-sr-only" }, (document.documentElement.lang === "en" ? "Replay step: " : "Revoir l'étape\u00A0: ")), e.name),
      h("span", { className: "yk-schema__said" }, e.text),
      minute ? h("span", { className: "yk-schema__bar", "aria-hidden": "true" }, e.skipped ? null : h("i", { style: { "--yk-schema-start": debut / total, "--yk-schema-share": (e.ms || 0) / total } })) : null,
      minute ? h("span", { className: "yk-schema__time" }, e.skipped ? (document.documentElement.lang === "en" ? "not tested" : "non testé") : faite ? temps(e.ms || 0) : "…") : null);
  };
  const { Button, Badge, Select, SegmentedControl } = __ds_scope;
  return h("div", Object.assign({ role: "group", "aria-label": label }, rest, { ref: racine, className: cx("yk-schema", className), "data-mode": mode, "data-timed": oui(minute), "data-paper": oui(imprime) }),
    T.length || views ? h("div", { className: "yk-schema__controls" },
      views && views.length > 2 ? h(Select, { label: viewLabel, size: "sm", options: views, value: vue, onChange: e => changer(e.target.value) }) : null,
      T.length ? h("div", { className: "yk-schema__routes", role: "group", "aria-label": (document.documentElement.lang === "en" ? "Follow a path" : "Suivre un trajet") }, T.map(t => h(Button, {
        key: t.id, className: "yk-schema__route", type: "button", size: "sm", icon: T.length === 1 ? ICONES.lire : minute ? undefined : ICONES.suivre, "aria-pressed": T.length > 1 ? trajet?.id === t.id : undefined,
        onClick: () => { toucher(null); suivre({ id: t.id, joue: true }); }
      }, t.name))) : null,
      views && views.length <= 2 ? h(SegmentedControl, { legend: viewLabel, hideLegend: true, size: "sm", options: views, value: vue, onChange: changer }) : null) : null,
    h("div", { ref: toile, className: "yk-schema__canvas", "data-zoned": oui(zones.length), "data-beside": oui(cote), "data-ready": oui(plan), style: { "--yk-schema-tracks": mode === "row" ? colonnes : mode === "stack" ? rangees : 1, "--yk-schema-lanes": rails.nombre && rails.nombre + 1 } },
      plan?.zones.map(z => h("div", { key: z.nom, className: "yk-schema__zone", style: z.place }, z.nom)),
      h("svg", { className: "yk-schema__links", "aria-hidden": "true", focusable: "false" },
        L.map(l => {
          const t = plan?.liens[l.id], chiffre = chiffres.includes(l.id), suivie = jeu.suivis.includes(l.id);
          return t && h("g", { key: l.id, "data-link": l.id, "data-type": l.type, "data-followed": oui(suivie), "data-encrypted": oui(chiffre), "data-tone": dit(l)[1], "data-dim": oui(foyer ? !lies.includes(l) : trajet && !suivie) },
            h("path", { d: t.d }), chiffre ? h("path", { className: "yk-schema__sheath", d: t.d }) : null, h("path", { className: "yk-schema__tip", d: t.pointe }), h("circle", { cx: t.port[0], cy: t.port[1], r: 3 }));
        }),
        h("path", { ref: trait, className: "yk-schema__trail", "data-type": lien(etapes[jeu.rang]?.links?.[0])?.type }),
        h("g", { ref: signal, className: "yk-schema__signal", "data-risk": oui(etapes[jeu.rang]?.risk && (jeu.sens === "retour" || !etapes[jeu.rang].back)) }, POINTS.map(([r], i) => h("circle", { key: i, r, style: { opacity: 0 } })))),
      mode === "column" ? enColonne() : [N.map(boite), L.map(mot)]),
    resultat ? h("div", { className: "yk-schema__result" },
      h(Badge, { tone: jeu.fini ? resultat.tone : "neutral" }, jeu.fini ? resultat.word : court ? pause ? (document.documentElement.lang === "en" ? "Paused" : "En pause") : (document.documentElement.lang === "en" ? "Running" : "En cours") : (document.documentElement.lang === "en" ? "Step " : "Étape ") + jeu.rang + (document.documentElement.lang === "en" ? " of " : " sur ") + etapes.length),
      h("div", { className: "yk-schema__phrases" }, phrases.map(([cle, court, long]) => h("p", { key: cle, "data-shown": oui(cle === dite) }, h("code", null, court), h("span", null, long)))),
      h("div", { ref: lecteur, className: "yk-schema__player" },
        h(Button, { type: "button", size: "sm", icon: court && !pause ? ICONES.pause : jeu.fini ? ICONES.revoir : ICONES.lire, onClick: () => court ? figer(!pause) : lire(jeu.fini ? 0 : jeu.rang) }, court && !pause ? "Pause" : jeu.fini ? (document.documentElement.lang === "en" ? "Replay" : "Revoir") : (document.documentElement.lang === "en" ? "Continue" : "Continuer")),
        jeu.fini ? null : h(Button, { type: "button", size: "sm", onClick: () => suivre({ id: trajet.id, joue: false }) }, (document.documentElement.lang === "en" ? "Show the result" : "Voir le résultat"))),
      h("span", { className: "yk-sr-only", role: "status" }, jeu.fini && suivi.joue ? resultat.word + ". " + resultat.value + ". " + resultat.text : "")) : null,
    trajet ? h("ol", { ref: liste, className: "yk-schema__steps" }, etapes.map(etape))
      : T.length ? h("p", { className: "yk-schema__invite" }, (document.documentElement.lang === "en" ? "Choose a path to see where it goes, or select a box to learn what it does." : "Choisissez un trajet pour voir par où il passe, ou touchez une boîte pour savoir ce qu'elle fait.")) : null);
}
Object.assign(__ds_scope, { Schema });
})(); } catch (e) { __ds_ns.__errors.push({ path: "Schema", error: String((e && e.message) || e) }); }

if (__ds_ns.__errors.length) throw Error(JSON.stringify(__ds_ns.__errors));
export const { Schema } = __ds_scope;
