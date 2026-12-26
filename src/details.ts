// Détail technique des nœuds et des liaisons, ouvert au clic sur le schéma.
// Source : la configuration Traefik et BunkerWeb du dépôt Docker-Compose. Le site
// est public : on décrit les mécanismes, jamais les IP ni les noms d'hôte
// internes (le SNI reste sous la forme <nœud>.local.<domaine>).
import type { Language } from './content';

export type DetailId = 'waf' | 'central' | 'authentik' | 'local' | 'backend' | 'tlsWaf' | 'tlsCentral';

export interface Detail {
    title: string;
    // [ce que l'étape garantit, en mots courants ; le réglage exact, en HTML]
    rows: [string, string][];
}

const SNI = '<code>&lt;node&gt;.local.&lt;domain&gt;</code>';
const SNI_FR = '<code>&lt;nœud&gt;.local.&lt;domaine&gt;</code>';

export const details: Record<Language, Record<DetailId, Detail>> = {
    en: {
        waf: {
            title: 'BunkerWeb',
            rows: [
                ['The visitor gets a secure connection', 'Public HTTPS certificate, managed by BunkerWeb'],
                ['Known attacks are blocked', 'WAF rules (ModSecurity)'],
                ['The filter checks that it is talking to the right server', 'HTTPS verified with the internal PKI: <code>REVERSE_PROXY_SSL_VERIFY=yes</code>'],
                ['It reaches the right machine', `SNI ${SNI}: <code>REVERSE_PROXY_SSL_SNI_NAME</code>`],
                ['The server knows which site is requested', 'Public name passed as is: <code>REVERSE_PROXY_CUSTOM_HOST</code>'],
                ['The server accepts only the filters on this path', 'Allow list of WAF IPs: <code>chain-back-waf</code>'],
            ],
        },
        central: {
            title: 'Central Traefik',
            rows: [
                ['The team gets a secure connection', "Let's Encrypt certificate, TLS 1.2 minimum, HTTP/3 advertised"],
                ['An unencrypted address is corrected automatically', '<code>web</code> redirected to <code>websecure</code>'],
                ['Nobody goes further without signing in', '<code>forwardAuth</code> to Authentik: <code>chain-standard-authentik</code>'],
                ['The browser remembers to always use encryption', 'One-year HSTS with subdomains, <code>nosniff</code>, compression'],
                ['The server is verified before any exchange', 'To each Local Traefik: internal PKI root in <code>serversTransport</code>'],
            ],
        },
        authentik: {
            title: 'Authentik',
            rows: [
                ['Signed in: the request moves on', 'Response <code>200</code>'],
                ['Not signed in: the sign-in page appears', 'Response <code>302</code>'],
                ['Each tool opens only to its own groups', 'One group <code>binding</code> per application; without one, every account gets in'],
                ['A disabled account is cut off at once', 'Its sessions are revoked, and the outpost is told'],
                ['The application knows who is asking', 'Headers <code>X-authentik-username</code>, <code>-groups</code>, <code>-email</code>…'],
                ['The answer really comes from Authentik', 'TLS verified against the internal PKI root'],
            ],
        },
        local: {
            title: 'Local Traefik',
            rows: [
                ['The server proves its identity', 'Short-lived certificate from the internal PKI (step-ca), through ACME HTTP-01'],
                ['It answers only to its own name', `Expected SNI: ${SNI}, TLS 1.2 minimum`],
                ['Visitors come only through the filter', 'WAF IPs only: <code>chain-back-waf</code>, <code>depth: 0</code>'],
                ['The team comes only through its door', 'Central Traefik IP only: <code>chain-back-standard</code>'],
                ['No application is published by mistake', '<code>exposedByDefault: false</code>, read-only Docker through <code>socket-proxy</code>'],
            ],
        },
        backend: {
            title: 'Backend',
            rows: [
                ['It cannot be reached from outside', 'No port published on the host'],
                ['Only the server door can talk to it', 'Docker <code>proxy</code> network, shared with the Local Traefik'],
                ['Each application is opened by choice', 'Docker labels, service by service'],
            ],
        },
        tlsWaf: {
            title: 'BunkerWeb to Local Traefik',
            rows: [
                ['Nobody can read the request on the way', 'HTTPS, or gRPCS for gRPC services'],
                ['The server shows its identity', 'Internal PKI certificate (step-ca)'],
                ['The filter verifies it', 'Internal PKI root, verification on'],
                ['It reaches the right machine', `SNI ${SNI}, because the connection targets an IP`],
                ['The requested site is known on arrival', 'Host: public service name'],
                ['Only the server shows a certificate', 'No mTLS'],
            ],
        },
        tlsCentral: {
            title: 'Central Traefik to Local Traefik',
            rows: [
                ['Nobody can read the request on the way', 'HTTPS'],
                ['The server shows its identity', 'Internal PKI certificate (step-ca)'],
                ['The team door verifies it', '<code>serversTransport</code>, root mounted read-only, no <code>insecureSkipVerify</code>'],
                ['It reaches the right machine', `SNI ${SNI}, because the connection targets an IP`],
                ['The requested tool is known on arrival', 'Original Host kept'],
                ['Only the server shows a certificate', 'No mTLS'],
            ],
        },
    },
    fr: {
        waf: {
            title: 'BunkerWeb',
            rows: [
                ['Le visiteur a une connexion sécurisée', 'Certificat HTTPS public, géré par BunkerWeb'],
                ['Les attaques connues sont bloquées', 'Règles WAF (ModSecurity)'],
                ["Le filtre vérifie qu'il parle au bon serveur", 'HTTPS vérifié avec la PKI interne\u00A0: <code>REVERSE_PROXY_SSL_VERIFY=yes</code>'],
                ['La demande arrive sur la bonne machine', `SNI ${SNI_FR}\u00A0: <code>REVERSE_PROXY_SSL_SNI_NAME</code>`],
                ['Le serveur sait quel site est demandé', 'Nom public transmis tel quel\u00A0: <code>REVERSE_PROXY_CUSTOM_HOST</code>'],
                ["Sur ce chemin, le serveur n'accepte que les filtres", 'Liste blanche des IP des WAF\u00A0: <code>chain-back-waf</code>'],
            ],
        },
        central: {
            title: 'Traefik central',
            rows: [
                ["L'équipe a une connexion sécurisée", "Certificat Let's Encrypt, TLS 1.2 minimum, HTTP/3 annoncé"],
                ['Une adresse non chiffrée est corrigée toute seule', '<code>web</code> redirigé vers <code>websecure</code>'],
                ["Personne n'avance sans s'être identifié", '<code>forwardAuth</code> vers Authentik\u00A0: <code>chain-standard-authentik</code>'],
                ['Le navigateur retient de toujours chiffrer', 'HSTS un an avec sous-domaines, <code>nosniff</code>, compression'],
                ['Le serveur est vérifié avant tout échange', 'Vers chaque Traefik local\u00A0: racine de la PKI interne dans <code>serversTransport</code>'],
            ],
        },
        authentik: {
            title: 'Authentik',
            rows: [
                ['Connecté\u00A0: la demande avance', 'Réponse <code>200</code>'],
                ["Pas connecté\u00A0: la page de connexion s'affiche", 'Réponse <code>302</code>'],
                ["Chaque outil ne s'ouvre qu'à ses groupes", 'Un <code>binding</code> de groupe par application\u00A0; sans lui, tous les comptes entrent'],
                ['Un compte désactivé est coupé aussitôt', "Ses sessions sont révoquées, et l'outpost est prévenu"],
                ["L'application sait qui se présente", 'En-têtes <code>X-authentik-username</code>, <code>-groups</code>, <code>-email</code>…'],
                ["La réponse vient bien d'Authentik", 'TLS vérifié avec la racine de la PKI interne'],
            ],
        },
        local: {
            title: 'Traefik local',
            rows: [
                ['Le serveur prouve son identité', 'Certificat de courte durée de la PKI interne (step-ca), via ACME HTTP-01'],
                ["Il ne répond qu'à son propre nom", `SNI attendu\u00A0: ${SNI_FR}, TLS 1.2 minimum`],
                ["Les visiteurs n'arrivent que par le filtre", 'IP des WAF uniquement\u00A0: <code>chain-back-waf</code>, <code>depth: 0</code>'],
                ["L'équipe n'arrive que par sa porte", 'IP du Traefik central uniquement\u00A0: <code>chain-back-standard</code>'],
                ["Aucune application n'est publiée par erreur", '<code>exposedByDefault: false</code>, Docker en lecture seule via <code>socket-proxy</code>'],
            ],
        },
        backend: {
            title: 'Backend',
            rows: [
                ["Elle n'est pas joignable de l'extérieur", "Aucun port publié sur l'hôte"],
                ['Seule la porte du serveur peut lui parler', 'Réseau Docker <code>proxy</code>, partagé avec le Traefik local'],
                ['Chaque application est ouverte volontairement', 'Labels Docker, service par service'],
            ],
        },
        tlsWaf: {
            title: 'BunkerWeb vers Traefik local',
            rows: [
                ['Personne ne peut lire la demande en route', 'HTTPS, ou gRPCS pour les services gRPC'],
                ['Le serveur présente son identité', 'Certificat de la PKI interne (step-ca)'],
                ['Le filtre la vérifie', 'Racine de la PKI interne, vérification active'],
                ['La demande arrive sur la bonne machine', `SNI ${SNI_FR}, car la connexion vise une IP`],
                ["Le site demandé est connu à l'arrivée", 'Host\u00A0: nom public du service'],
                ['Seul le serveur présente un certificat', 'Pas de mTLS'],
            ],
        },
        tlsCentral: {
            title: 'Traefik central vers Traefik local',
            rows: [
                ['Personne ne peut lire la demande en route', 'HTTPS'],
                ['Le serveur présente son identité', 'Certificat de la PKI interne (step-ca)'],
                ["La porte de l'équipe la vérifie", '<code>serversTransport</code>, racine montée en lecture seule, sans <code>insecureSkipVerify</code>'],
                ['La demande arrive sur la bonne machine', `SNI ${SNI_FR}, car la connexion vise une IP`],
                ["L'outil demandé est connu à l'arrivée", "Host d'origine conservé"],
                ['Seul le serveur présente un certificat', 'Pas de mTLS'],
            ],
        },
    },
};
