// Recopie dans src/youkyi/ la part de @youkyi/ui que ce site emploie.
//
//   node scripts/sync-ui.mjs <dossier du paquet @youkyi/ui décompressé>
//
// Pourquoi une copie : le site est construit par GitHub Actions, qui ne voit pas le registre
// GitLab privé, et le dépôt est public. Le paquet entier embarque les guides internes de la
// marque : seuls les modules et les feuilles listés ici sortent. src/youkyi/ est généré, ne pas
// l'éditer : corriger dans youkyi-brand, puis relancer ce script.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const paquet = process.argv[2];
assert(paquet, 'Usage : node scripts/sync-ui.mjs <dossier du paquet @youkyi/ui>');
const { name, version } = JSON.parse(readFileSync(join(paquet, 'package.json'), 'utf8'));
assert.equal(name, '@youkyi/ui');

const racine = join(import.meta.dirname, '..');
const dest = join(racine, 'src/youkyi');
const lire = (f) => readFileSync(join(paquet, f), 'utf8');

const composants = ['Nav', 'Footer', 'Schema', 'Hero', 'Tooltip', 'Glass', 'Switch'];

// Ordre alphabétique du DS : la cascade en dépend.
const feuilles = [
  '00-base', '11-btn', '11c-copie', '12-field', '15-switch', '15b-theme-sweep', '21-badge', '23-nav', '23b-nav-glass', '25-ymark',
  '26-lockup', '28b-schema', '30-hero', '33-site-footer', '36-code', '40-meta', '51-select', '54-btngroup',
  '67-tooltip', '72-menu', '73-popover', '80-layout', '90-spinner',
  '96-mouvement', '97-elevation', '97a-adaptation', '97b-yk-glass', '98-forced-colors', '99-print',
];

// Textes écrits en français dans les composants. La page anglaise les lit traduits, d'après
// <html lang>. Un texte introuvable arrête la copie : le DS a changé, relire cette table.
// ponytail: réécriture de littéraux, à retirer le jour où ces composants acceptent des libellés.
const anglais = {
  Schema: {
    '"fr-FR"': '"en-GB"', '"État"': '"State"', '"Risque · "': '"Risk · "', '"De "': '"From "', '" à "': '" to "',
    '"\\u00A0: "': '": "', '"En cas de panne"': '"If it goes down"', '"Revoir l\'étape\\u00A0: "': '"Replay step: "',
    '"non testé"': '"not tested"', '"Suivre un trajet"': '"Follow a path"', '"En pause"': '"Paused"',
    '"En cours"': '"Running"', '"Étape "': '"Step "', '" sur "': '" of "', '"Revoir"': '"Replay"',
    '"Continuer"': '"Continue"', '"Voir le résultat"': '"Show the result"',
    '"Choisissez un trajet pour voir par où il passe, ou touchez une boîte pour savoir ce qu\'elle fait."':
      '"Choose a path to see where it goes, or select a box to learn what it does."',
  },
  ThemeSwitch: { '"Apparence"': '"Appearance"', '"Système"': '"System"', '"Clair"': '"Light"', '"Sombre"': '"Dark"' },
  Footer: { '"Plan du site"': '"Site map"' },
};

rmSync(dest, { recursive: true, force: true });
for (const d of ['js', 'css', 'fonts']) mkdirSync(join(dest, d), { recursive: true });

const faits = new Set();
function module(nom) {
  if (faits.has(nom)) return;
  faits.add(nom);
  let code = lire(`esm/${nom}.js`);
  for (const [, dep] of code.matchAll(/^import .* from '\.\/([\w-]+)\.js';$/gm)) module(dep);
  for (const [fr, en] of Object.entries(anglais[nom] ?? {})) {
    assert(code.includes(fr), `${nom} : texte introuvable ${fr}`);
    code = code.replaceAll(fr, `(document.documentElement.lang === "en" ? ${en} : ${fr})`);
  }
  writeFileSync(join(dest, 'js', nom + '.js'), code);
}
composants.forEach(module);

const polices = lire('ds/polices.css').replace(/url\((["']?)[^)"']*\/([\w-]+\.woff2)\1\)/g, (_, _q, f) => {
  copyFileSync(join(paquet, 'design-system/project/fonts', f), join(dest, 'fonts', f));
  return `url("../fonts/${f}")`;
});
// Les licences accompagnent les polices redistribuées.
for (const f of ['Geist-OFL.txt', 'IBMPlexMono-OFL.txt', 'Inter-LICENSE.txt']) copyFileSync(join(paquet, 'ds/fonts', f), join(dest, 'fonts', f));
writeFileSync(join(dest, 'css/polices.css'), polices);
writeFileSync(join(dest, 'css/tokens.css'), lire('tokens/tokens.css'));
for (const f of feuilles) writeFileSync(join(dest, 'css', f + '.css'), lire(`design-system/src/css/${f}.css`));
writeFileSync(join(dest, 'css/vitrine.css'), lire('ds/vitrine.css'));
writeFileSync(
  join(dest, 'index.css'),
  `/* @youkyi/ui ${version}, généré par scripts/sync-ui.mjs. */\n` +
    ['polices', 'tokens', ...feuilles, 'vitrine'].map((f) => `@import './css/${f}.css';\n`).join(''),
);

copyFileSync(join(paquet, 'ds/theme-resolver.js'), join(racine, 'public/theme-resolver.js'));
for (const f of ['favicon.svg', 'favicon.ico']) copyFileSync(join(paquet, 'assets/logo', f), join(racine, 'public', f));
console.log(`@youkyi/ui ${version} : ${faits.size} modules, ${feuilles.length} feuilles.`);
