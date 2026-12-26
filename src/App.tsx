import { Fragment, useLayoutEffect, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { ChevronDown, Database, House, ShieldCheck, TriangleAlert } from 'lucide-react';
import { Footer } from './youkyi/js/Footer.js';
import { Hero } from './youkyi/js/Hero.js';
import { Nav } from './youkyi/js/Nav.js';
import { Schema } from './youkyi/js/Schema.js';
import { Switch } from './youkyi/js/Switch.js';
import { Tooltip } from './youkyi/js/Tooltip.js';
import { diagram, footer, language, nav, origins, page, protections } from './content';
import { details } from './details';
import { FlowScene } from './FlowScene';
import { cameFromYoukyi } from './origin.js';

const fromYoukyi = cameFromYoukyi();
const html = (value: string) => <span dangerouslySetInnerHTML={{ __html: value }} />;

// Passe d'une menace à l'autre en transformant les éléments (voir « Morphing » dans app.css). Sans l'API,
// ou en mouvement réduit, le changement est direct.
let morphs = 0;
function morph(change: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
  const root = document.documentElement;
  const mine = ++morphs;
  root.dataset.morph = '';
  const passage = document.startViewTransition(() => flushSync(change));
  // Un clic pendant le passage saute à la fin du précédent : ce n'est pas une erreur.
  passage.ready.catch(() => {});
  passage.finished.finally(() => { if (mine === morphs) delete root.dataset.morph; });
}

// Une menace à la fois : elle arrive par la gauche, la protection est au milieu, les données à droite.
function Protections() {
  const [chosen, choose] = useState(0);
  const [on, turn] = useState(true);
  const { from, ton, icon, who, tool, role, key, held, breach, ...it } = protections[chosen];
  return (
    <section className="yk-section yk-container ta-large" aria-labelledby="details">
      <div className="yk-section__head">
        <h2 id="details">{page.details}</h2>
        <p className="yk-section__lead">{page.detailsLead}</p>
      </div>
      <div className="ta-protections">
        <fieldset className="ta-menaces">
          <legend className="yk-sr-only">{page.threats}</legend>
          {protections.map((p, i) => (
            <Fragment key={p.tool}>
              {p.from !== protections[i - 1]?.from && (
                <p id={p.from} data-ton={origins[p.from].ton}><b>{origins[p.from].name}</b> {origins[p.from].detail}</p>
              )}
              <label>
                <input type="radio" name="menace" aria-describedby={p.from} checked={i === chosen} onChange={() => morph(() => { choose(i); turn(true); })} />
                {i === chosen && <i aria-hidden="true" />}
                {p.icon}<span>{p.threat}</span>
              </label>
            </Fragment>
          ))}
        </fieldset>
        <div className="ta-essai" data-ton={ton} data-passe={!on}>
          <div className="ta-trajet" key={chosen} aria-hidden="true">
            <span className="ta-rond">{icon}</span><i /><b /><i /><span className="ta-rond"><Database /></span>
          </div>
          <div className="ta-noms">
            <p><b>{who}</b><small>{origins[from].short}</small></p>
            <p><b>{tool}</b><small>{role}</small></p>
            <p><b>{page.data}</b><small>{on ? page.safe : page.exposed}</small></p>
          </div>
          <Switch checked={on} onChange={turn} aria-label={`${page.active}, ${tool}`} label={on ? page.active : page.cut} />
          <p className="ta-verdict" role="status">{on ? <ShieldCheck aria-hidden="true" /> : <TriangleAlert aria-hidden="true" />}<span>{on ? held : breach}</span></p>
          <details className="ta-tous">
            <summary>{page.settings(tool)}<ChevronDown size={18} aria-hidden="true" /></summary>
            <p>{page.tested} <code>{key}</code> → <code>{on ? it.on : it.off}</code></p>
            {it.details.map((id) => {
              const { title, rows } = details[language][id];
              return (
                <section key={id}>
                  <h3>{title}</h3>
                  <dl>{rows.map(([garantie, reglage]) => <div key={garantie}><dt>{garantie}</dt><dd>{html(reglage)}</dd></div>)}</dl>
                </section>
              );
            })}
          </details>
        </div>
      </div>
    </section>
  );
}

// Comme sur la vitrine, la langue est le dernier lien de la liste, donc dans le menu sur mobile.
// Nav n'a pas de place prévue pour elle : on l'ajoute à sa liste.
function LanguageLink() {
  const [list, setList] = useState<Element | null>(null);
  useLayoutEffect(() => setList(document.querySelector('.ta-nav .yk-nav__list')), []);
  return list && createPortal(
    <li>
      <a className="yk-nav__link" href={nav.otherHref} lang={nav.other} hrefLang={nav.other} aria-label={nav.otherLabel}>{nav.other.toUpperCase()}</a>
    </li>,
    list,
  );
}

export default function App() {
  return (
    <>
      <a className="yk-page__skip" href="#contenu">{nav.skip}</a>
      {/* Même enveloppe que la vitrine : elle porte le verre et ne crée pas de boîte, pour que la barre reste collée. */}
      <div className="ta-nav yk-glass" data-vitrine="site/navigation">
        <Nav sticky lang={language} items={nav.items} homeHref={nav.home} contactHref={nav.contact}>
          {fromYoukyi && (
            <Tooltip content={nav.back} placement="bottom-end">
              <a className="yk-btn yk-btn--secondary yk-btn--sm yk-nav__exit" href={nav.home} aria-label={nav.back}>
                <House size={20} aria-hidden="true" />
                <span>youkyi.fr</span>
              </a>
            </Tooltip>
          )}
        </Nav>
        <LanguageLink />
      </div>

      <main id="contenu" tabIndex={-1}>
        <div className="yk-container">
          <Hero title={page.title} lead={page.lead} primary="" secondary="" points={[]} />
        </div>

        <section className="yk-section yk-container ta-large" aria-labelledby="diagram">
          <div className="yk-section__head">
            <h2 id="diagram">{page.diagram}</h2>
            <p className="yk-section__lead">{page.diagramLead}</p>
          </div>
          <Schema {...diagram} />
        </section>

        <section className="yk-section yk-container ta-large" aria-labelledby="principles">
          <h2 id="principles" className="ta-promesse">{page.principles}</h2>
          <p className="yk-section__lead">{page.principlesLead}</p>
          <FlowScene />
        </section>

        <Protections />

        <section className="ta-fin" aria-labelledby="end">
          <div className="yk-container ta-large">
            <h2 id="end">{page.end}</h2>
            <p className="yk-section__lead">{page.endLead}</p>
            <div className="yk-hero__actions">
              <a className="yk-btn yk-btn--primary" href={nav.contact}>{page.endPrimary}</a>
              <a className="yk-btn yk-btn--secondary" href={page.endSecondaryHref}>{page.endSecondary}</a>
            </div>
          </div>
        </section>
      </main>

      <div className="yk-container">
        <Footer columns={footer.columns} baseline={footer.baseline} legal={footer.legal} />
      </div>
    </>
  );
}
