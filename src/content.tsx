// Textes et données de la page, dans les deux langues. La langue vient de <html lang> : une page
// statique par langue (index.html, fr/index.html).
// Copy alignée sur la charte youkyi : vouvoiement, casse phrase, espace insécable (\u00A0) devant « : ».
import type { ReactNode } from 'react';
import { AppWindow, Bot, Crosshair, DoorClosed, Ear, Fingerprint, Globe, Route, Shield, Users, UserX, Waypoints, Wrench } from 'lucide-react';
import type { DetailId } from './details';

export type Language = 'fr' | 'en';
export const language: Language = document.documentElement.lang === 'fr' ? 'fr' : 'en';

const t = (fr: string, en: string) => (language === 'fr' ? fr : en);

// Mêmes adresses que la vitrine (youkyi-site, apps/site/src/lib/i18n.ts).
const site = (fr: string, en: string) => 'https://youkyi.fr' + t(fr, en);
const home = site('/', '/en/');
const missions = site('/missions/', '/en/services/');
const contact = site('/contact/', '/en/contact/');
const journal = site('/journal/', '/en/journal/');
const docs = site('/docs/', '/docs/');

export const nav = {
  home,
  contact,
  items: [
    { label: t('Accueil', 'Home'), href: home },
    { label: t('Missions', 'Services'), href: missions },
    { label: 'Journal', href: journal },
    { label: 'Documentation', href: docs },
  ],
  other: t('en', 'fr') as Language,
  otherHref: t('/', '/fr/'),
  otherLabel: t('English', 'Français'),
  back: t('Revenir sur youkyi.fr', 'Back to youkyi.fr'),
  skip: t('Aller au contenu', 'Skip to content'),
};

export const footer = {
  baseline: t('Administrateur systèmes, réseaux & cyber, indépendant.', 'Independent systems, network and security administrator.'),
  legal: t('Alexandre AGASSEAU · Entrepreneur individuel', 'Alexandre AGASSEAU · Sole trader'),
  columns: [
    { title: t('Prestations', 'Services'), links: [{ label: t('Missions', 'IT services'), href: missions }, { label: 'Contact', href: contact }] },
    { title: t('Ressources', 'Resources'), links: [{ label: 'Journal', href: journal }, { label: 'Documentation', href: docs }] },
    {
      title: t('Informations', 'Information'),
      links: [
        { label: t('Mentions légales', 'Legal notice'), href: site('/mentions-legales/', '/en/legal/') },
        { label: t('Confidentialité', 'Privacy'), href: site('/confidentialite/', '/en/privacy/') },
      ],
    },
  ],
};

export const page = {
  title: t('Architecture réseau sécurisée «\u00A0Zero Trust\u00A0»', 'Secure “Zero Trust” network architecture'),
  lead: t(
    "Ne faire confiance à personne par défaut, même au bureau\u00A0: chaque demande est contrôlée avant d'atteindre une application.",
    'Trust nobody by default, not even in the office: every request is checked before it reaches an application.',
  ),
  diagram: t('Qui peut entrer, et par où', 'Who gets in, and which way'),
  diagramLead: t(
    "Choisissez qui se présente pour suivre son trajet, ou touchez une boîte pour savoir à quoi elle sert.",
    'Choose who is asking to follow their path, or select a box to learn what it is for.',
  ),
  principles: t("Rien n'atteint une application sans avoir été contrôlé.", 'Nothing reaches an application without being checked.'),
  principlesLead: t(
    "Les attaques et les inconnus s'arrêtent à la première porte. Les autres demandes rejoignent leur site, par une seule entrée.",
    'Attacks and strangers stop at the first door. Other requests reach their site, through a single entry.',
  ),
  details: t('À quoi sert chaque protection\u00A0?', 'What is each protection for?'),
  detailsLead: t('Choisissez une menace, puis coupez la protection\u00A0: vous verrez ce qu\'elle vous évite.', 'Choose a threat, then switch the protection off: you will see what it spares you.'),
  threats: t('Menace', 'Threat'),
  data: t('Vos données', 'Your data'),
  safe: t("à l'abri", 'safe'),
  exposed: t('exposées', 'exposed'),
  active: t('Protection active', 'Protection on'),
  cut: t('Protection coupée', 'Protection off'),
  tested: t('Réglage essayé ici\u00A0:', 'Setting tried here:'),
  settings: (tool: string) => t(`Tous les réglages ${/^[AEIOU]/.test(tool) ? "d'" : 'de '}${tool}`, `All ${tool} settings`),
  end: t('Parlez-moi de votre projet', 'Tell me about your project'),
  endLead: t(
    "Vous voulez protéger vos applications de cette façon\u00A0? Écrivez-moi, c'est moi qui vous réponds.",
    'Want to protect your applications this way? Write to me: I am the one who answers.',
  ),
  endPrimary: t('Me contacter', 'Contact me'),
  endSecondary: t('Voir le code sur GitHub', 'See the code on GitHub'),
  endSecondaryHref: 'https://github.com/YouKyi/traefik-archi',
};

// La scène animée (FlowScene.tsx). C'est une simulation : les nombres comptent ses points, pas de vraies visites.
export const gate = {
  labels: {
    visitors: [t('Visiteurs', 'Visitors'), t('depuis Internet', 'from the Internet')],
    team: [t('Équipe', 'Team'), t('bureau ou VPN', 'office or VPN')],
    filter: [t('Demande saine\u00A0?', 'Safe request?'), 'BunkerWeb'],
    identity: [t('Identité prouvée\u00A0?', 'Proven identity?'), 'Authentik'],
    site: [t('Site public', 'Public site'), 'DMZ'],
    tool: [t('Site interne', 'Internal site'), t('LAN interne', 'Internal LAN')],
  },
  // Des mots courts : on les lit en suivant le point.
  stories: [
    ['visitor', t('Un client', 'A customer')],
    ['attack', t('Un robot malveillant', 'A malicious bot')],
    ['member', t('Une collègue', 'A colleague')],
    ['stranger', t('Un inconnu au bureau', 'A stranger in the office')],
    ['direct', t('Accès direct', 'Direct access')],
  ],
  try: t('Essayez de passer', 'Try to get through'),
  tries: {
    attack: [t('Attaquer le site', 'Attack the site'), t('20 attaques lancées\u00A0: le filtre les reconnaît et les arrête.', '20 attacks sent: the filter recognises them and stops them.')],
    stranger: [t('Entrer sans compte', 'Enter without an account'), t("20 inconnus sur le réseau interne\u00A0: sans compte, la porte de l'équipe reste fermée.", '20 strangers on the internal network: without an account, the team door stays shut.')],
    direct: [t('Viser le serveur', 'Aim at the server'), t("20 accès directs\u00A0: le serveur n'a qu'une porte, et elle n'ouvre pas de ce côté.", '20 direct attempts: the server has a single door, and it does not open on this side.')],
  },
  pause: 'Pause',
  play: t('Lancer', 'Play'),
};

const encryptedText = t(
  "La demande part vers le serveur par une liaison chiffrée. L'identité du serveur est vérifiée.",
  'The request goes to the server over an encrypted link. The identity of the server is verified.',
);
const arrival = (link: string) => ({
  name: t('Arrivée', 'Arrival'),
  links: [link],
  text: t('La porte du serveur transmet la demande au site.', 'The server door passes the request to the site.'),
});
const skipped = [
  { name: t('Trajet chiffré', 'Encrypted trip'), skipped: true },
  { name: t('Arrivée', 'Arrival'), skipped: true },
];
const verified = (word: string): [string, string] => ['verified', word];

// Le nom dit le rôle en mots courants, le détail donne le produit. `data-ton` porte la couleur (app.css).
export const schema = {
  label: t("Schéma des accès au site public, dans la DMZ, et au site interne, dans le LAN", 'Diagram of access to the public site, in the DMZ, and to the internal site, in the LAN'),
  defaultRoute: 'public',
  // L'ordre des zones fixe leur couleur dans app.css.
  zones: [
    { name: t('DMZ · publique', 'DMZ · public'), nodes: ['waf', 'dmz', 'site'] },
    { name: t('LAN interne · privé', 'Internal LAN · private'), nodes: ['internal', 'central', 'authentik', 'lan', 'tool'] },
  ],
  nodes: [
    {
      id: 'public', icon: <Globe data-ton="public" />, place: [1, 1], name: t('Visiteur', 'Visitor'), detail: 'Internet',
      text: t("N'importe qui sur Internet\u00A0: un client, un curieux ou un robot.", 'Anyone on the Internet: a customer, a passer-by or a bot.'),
    },
    {
      id: 'waf', icon: <Shield data-ton="public" />, place: [2, 1], name: t('Filtre de sécurité', 'Security filter'), detail: 'BunkerWeb',
      text: t("Examine chaque visite et écarte les attaques, à l'entrée de la DMZ. En termes techniques, un WAF.", 'Examines every visit and turns attacks away, at the edge of the DMZ. In technical terms, a WAF.'),
      outage: t("Les sites publics qu'il protège ne répondent plus. L'équipe garde son accès.", 'The public sites it protects stop responding. The team keeps its access.'),
    },
    {
      id: 'dmz', icon: <DoorClosed data-ton="public" />, place: [3, 1], name: t('Porte du serveur', 'Server door'), detail: t('Traefik local', 'Local Traefik'),
      text: t("La seule façon d'entrer sur ce serveur de la DMZ. Elle n'ouvre qu'au filtre.", 'The only way into this DMZ server. It opens only to the filter.'),
      outage: t('Les sites publics de ce serveur ne répondent plus. Les outils internes continuent.', 'The public sites on this server stop responding. Internal tools carry on.'),
    },
    {
      id: 'site', icon: <AppWindow data-ton="server" />, place: [4, 1], name: t('Site public', 'Public site'), detail: 'www.\u200Bexample.com',
      text: t("Un site ouvert à tous. Il vit dans la DMZ, une zone isolée du LAN interne\u00A0: s'il est attaqué, les outils de l'équipe restent à part.", 'A site open to everyone. It lives in the DMZ, a zone isolated from the internal LAN: if it is attacked, the team tools stay apart.'),
    },
    {
      id: 'internal', icon: <Users data-ton="team" />, place: [1, 2], name: t('Équipe', 'Team'), detail: t('bureau ou VPN', 'office or VPN'),
      text: t("Une personne au bureau, ou à distance par le VPN. Elle doit tout de même s'identifier.", 'Someone in the office, or remote through the VPN. They still have to sign in.'),
    },
    {
      id: 'central', icon: <Waypoints data-ton="team" />, place: [2, 2], name: t("Porte de l'équipe", 'Team door'), detail: t('Traefik central', 'Central Traefik'),
      text: t("Reçoit les demandes de l'équipe et ne laisse passer que les personnes identifiées.", 'Receives requests from the team and lets only identified people through.'),
      outage: t("L'équipe n'a plus accès aux services. Les sites publics continuent.", 'The team loses access to the services. Public sites carry on.'),
    },
    {
      id: 'authentik', icon: <Fingerprint data-ton="team" />, place: [2, 3], name: t("Contrôle d'identité", 'Identity check'), detail: 'Authentik',
      text: t("Vérifie qui se présente, comme un badge à l'accueil.", 'Checks who is asking, like a badge at the front desk.'),
      outage: t("Plus personne ne peut s'identifier\u00A0: la porte de l'équipe reste fermée. Les sites publics continuent.", 'Nobody can be identified: the team door stays shut. Public sites carry on.'),
    },
    {
      id: 'lan', icon: <DoorClosed data-ton="team" />, place: [3, 2], name: t('Porte du serveur', 'Server door'), detail: t('Traefik local', 'Local Traefik'),
      text: t("La seule façon d'entrer sur ce serveur interne. Elle n'ouvre qu'à la porte de l'équipe.", 'The only way into this internal server. It opens only to the team door.'),
      outage: t('Les outils internes de ce serveur ne répondent plus. Les sites publics continuent.', 'The internal tools on this server stop responding. Public sites carry on.'),
    },
    {
      id: 'tool', icon: <Wrench data-ton="server" />, place: [4, 2], name: t('Site interne', 'Internal site'), detail: 'wiki.\u200Bexample.com',
      text: t("Un outil réservé à l'équipe\u00A0: wiki, supervision… Il vit dans le LAN interne, sans porte vers Internet.", 'A tool for the team only: wiki, monitoring… It lives in the internal LAN, with no door to the Internet.'),
    },
  ],
  links: [
    { id: 'wan', from: 'public', to: 'waf', label: t('Visite', 'Visit') },
    { id: 'lan', from: 'internal', to: 'central', label: t('Demande', 'Request') },
    { id: 'auth', from: 'central', to: 'authentik', label: t('Badge\u00A0?', 'Badge?') },
    { id: 'tlsWaf', from: 'waf', to: 'dmz', label: t('Chiffré', 'Encrypted') },
    { id: 'tlsCentral', from: 'central', to: 'lan', label: t('Chiffré', 'Encrypted') },
    { id: 'site', from: 'dmz', to: 'site', label: t('Accès privé', 'Private') },
    { id: 'tool', from: 'lan', to: 'tool', label: t('Accès privé', 'Private') },
  ],
  routes: [
    {
      id: 'public', name: t('Un visiteur', 'A visitor'),
      steps: [
        {
          name: t('Filtrage', 'Filtering'), links: ['wan'], marks: { waf: verified(t('Rien à signaler', 'All clear')) },
          text: t('Le filtre examine la visite. Elle est normale, il la laisse passer.', 'The filter examines the visit. It is normal, so it goes through.'),
        },
        { name: t('Trajet chiffré', 'Encrypted trip'), links: ['tlsWaf'], encrypted: true, text: encryptedText },
        arrival('site'),
      ],
      result: {
        tone: 'verified', word: t('Accès autorisé', 'Allowed'), value: t('La page s\'affiche', 'The page loads'),
        text: t("Le visiteur n'a parlé qu'au filtre, jamais directement au serveur.", 'The visitor only talked to the filter, never to the server itself.'),
      },
    },
    {
      id: 'attack', name: t('Une attaque', 'An attack'),
      steps: [
        {
          name: t('Tentative', 'Attempt'), links: ['wan'], risk: true, says: { wan: [t('Attaque', 'Attack'), t('Attaque', 'Attack'), 'risk'] },
          // La marque se pose à l'arrivée de l'attaque : c'est elle qui déclenche le refus de la carte (app.css).
          marks: { waf: ['risk', t('Bloqué', 'Blocked')] },
          text: t('Un robot envoie une demande piégée pour lire la base de données\u00A0: une injection SQL.', 'A bot sends a booby-trapped request to read the database: an SQL injection.'),
        },
        {
          name: t('Blocage', 'Blocking'), links: ['wan'], says: { wan: [t('Refusé', 'Refused'), t('Refusé', 'Refused'), 'risk'] },
          text: t("Le filtre reconnaît l'attaque et la refuse (erreur 403).", 'The filter recognises the attack and refuses it (error 403).'),
        },
        ...skipped,
      ],
      result: {
        tone: 'verified', word: t('Attaque bloquée', 'Attack blocked'), value: t('Arrêtée au filtre', 'Stopped at the filter'),
        text: t("Le site public n'a rien vu passer, et le LAN interne n'est même pas sur le chemin.", 'The public site saw nothing, and the internal LAN is not even on the way.'),
      },
    },
    {
      id: 'internal', name: t("Un membre de l'équipe", 'A team member'),
      steps: [
        {
          name: t('Demande', 'Request'), links: ['lan'],
          text: t("La demande arrive à la porte de l'équipe, depuis le bureau ou le VPN.", 'The request reaches the team door, from the office or the VPN.'),
        },
        {
          name: t('Identité', 'Identity'), links: ['auth'], back: true, says: { auth: [t('Badge\u00A0?', 'Badge?'), t('Connu', 'Known')] },
          marks: { authentik: verified(t('Identité vérifiée', 'Verified')) },
          text: t('La personne est bien connectée à son compte\u00A0: elle peut avancer.', 'The person is signed in to their account: they can move on.'),
        },
        { name: t('Trajet chiffré', 'Encrypted trip'), links: ['tlsCentral'], encrypted: true, text: encryptedText },
        arrival('tool'),
      ],
      result: {
        tone: 'verified', word: t('Accès autorisé', 'Allowed'), value: t("L'outil s'ouvre", 'The tool opens'),
        text: t("L'identité est contrôlée à chaque demande, même depuis le bureau.", 'Identity is checked on every request, even from the office.'),
      },
    },
    {
      id: 'refused', name: t('Un inconnu sur le réseau', 'A stranger on the network'),
      steps: [
        {
          name: t('Demande', 'Request'), links: ['lan'],
          text: t("Quelqu'un est sur le réseau interne, mais n'est pas connecté à un compte.", 'Someone is on the internal network, but not signed in to an account.'),
        },
        {
          name: t('Identité', 'Identity'), links: ['auth'], back: true, says: { auth: [t('Badge\u00A0?', 'Badge?'), t('Inconnu', 'Unknown'), 'risk'] },
          marks: { authentik: ['risk', t('Non identifié', 'Unknown')] },
          text: t("Personne n'est identifié\u00A0: la page de connexion s'affiche.", 'Nobody is identified: the sign-in page appears.'),
        },
        ...skipped,
      ],
      result: {
        tone: 'risk', word: t('Accès refusé', 'Access refused'), value: t('Connexion demandée', 'Sign-in required'),
        text: t("Être sur le réseau ne suffit pas\u00A0: le site interne n'a rien vu passer.", 'Being on the network is not enough: the internal site saw nothing.'),
      },
    },
  ],
};

// Une menace par outil : ce qui se passe avec la protection (`held`), puis sans elle (`breach`).
// D'où vient la menace. Mêmes couleurs que les zones du schéma : bleu côté Internet, ocre côté LAN.
export const origins = {
  wan: { ton: 'public', name: 'WAN', detail: t('depuis Internet', 'from the Internet'), short: t('depuis Internet', 'from the Internet') },
  lan: { ton: 'team', name: 'LAN', detail: t('depuis le réseau interne', 'from the internal network'), short: t('depuis le LAN', 'from the LAN') },
};
interface Protection { from: keyof typeof origins; ton: string; icon: ReactNode; threat: string; who: string; tool: string; role: string; key: string; on: string; off: string; held: string; breach: string; details: DetailId[] }
export const protections: Protection[] = [
  {
    from: 'wan', ton: 'public', icon: <Bot />, threat: t('Un robot attaque le site', 'A bot attacks the site'), who: t('Un robot', 'A bot'),
    tool: 'BunkerWeb', role: t('le filtre', 'the filter'), key: 'USE_MODSECURITY', on: 'yes', off: 'no', details: ['waf', 'tlsWaf'],
    held: t("Le filtre reconnaît l'attaque et la bloque.", 'The filter recognises the attack and blocks it.'),
    breach: t("L'attaque peut atteindre la base de données.", 'The attack can reach the database.'),
  },
  {
    from: 'wan', ton: 'server', icon: <Route />, threat: t('Une demande contourne le filtre', 'A request goes around the filter'), who: t('Un détour', 'A detour'),
    tool: t('Traefik local', 'Local Traefik'), role: t('la porte du serveur', 'the server door'), key: 'chain-back-waf', on: t('IP des filtres', 'filter IPs'), off: t('toutes les IP', 'any IP'), details: ['local'],
    held: t("Le serveur n'ouvre qu'au filtre. Le détour ne mène nulle part.", 'The server opens only to the filter. The detour leads nowhere.'),
    breach: t('Elle entre sans avoir été examinée.', 'It gets in without being examined.'),
  },
  {
    from: 'lan', ton: 'team', icon: <UserX />, threat: t('Un inconnu entre sur le réseau', 'A stranger gets on the network'), who: t('Un inconnu', 'A stranger'),
    tool: 'Authentik', role: t("le contrôle d'identité", 'the identity check'), key: 'forwardAuth', on: 'Authentik', off: t('aucun', 'none'), details: ['authentik'],
    held: t("On lui demande un compte. Il n'en a pas, il reste dehors.", 'They are asked for an account. They have none, so they stay out.'),
    breach: t("Il ouvre les outils de l'équipe comme s'il en faisait partie.", 'They open the team tools as if they were part of it.'),
  },
  {
    from: 'lan', ton: 'team', icon: <Ear />, threat: t("Quelqu'un écoute le réseau", 'Someone listens to the network'), who: t('Un curieux', 'A snooper'),
    tool: t('Traefik central', 'Central Traefik'), role: t("la porte de l'équipe", 'the team door'), key: 'redirections', on: 'websecure', off: t('aucune', 'none'), details: ['central', 'tlsCentral'],
    held: t('Tout est chiffré\u00A0: ce qui passe est illisible.', 'Everything is encrypted: what goes by cannot be read.'),
    breach: t('Un mot de passe peut être lu en chemin.', 'A password can be read on the way.'),
  },
  {
    from: 'lan', ton: 'server', icon: <Crosshair />, threat: t("On vise l'appli directement", 'The app is targeted directly'), who: t('Un intrus', 'An intruder'),
    tool: 'Docker', role: t("l'isolement", 'isolation'), key: 'ports', on: t('aucun', 'none'), off: '8080:8080', details: ['backend'],
    held: t("L'appli n'a aucune entrée visible sur le réseau.", 'The app has no entry visible on the network.'),
    breach: t("L'appli répond à tout le réseau, sans contrôle.", 'The app answers the whole network, unchecked.'),
  },
];

// La fiche d'une boîte s'affiche à distance d'elle (app.css) : elle commence donc par son nom.
export const diagram = {
  ...schema,
  nodes: schema.nodes.map((n) => ({ ...n, text: <><b>{n.name}</b>{n.text}</> })),
};
