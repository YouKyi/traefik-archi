// Le visiteur arrive-t-il de youkyi.fr (ou d'un de ses sous-domaines, sauf ce site) ?
export function isFromYoukyi(referrer, ownHost) {
  try {
    const { hostname, protocol } = new URL(referrer);
    return protocol === 'https:' && hostname !== ownHost && /^(.+\.)?youkyi\.fr$/.test(hostname);
  } catch {
    return false; // referrer vide
  }
}

const KEY = 'ta-from-youkyi';

// Retenu le temps de l'onglet : changer de langue remplace le referrer par ce site.
export function cameFromYoukyi() {
  const now = isFromYoukyi(document.referrer, location.hostname);
  try {
    if (now) sessionStorage.setItem(KEY, '1');
    return now || sessionStorage.getItem(KEY) === '1';
  } catch {
    return now; // stockage refusé
  }
}
