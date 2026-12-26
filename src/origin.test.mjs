import test from 'node:test';
import assert from 'node:assert/strict';
import { isFromYoukyi } from './origin.js';

test('retour vers youkyi.fr selon la provenance', () => {
  const own = 'traefik-archi.youkyi.fr';
  for (const ok of ['https://youkyi.fr/', 'https://www.youkyi.fr/x', 'https://link.youkyi.fr/']) assert(isFromYoukyi(ok, own), ok);
  for (const ko of ['', 'https://traefik-archi.youkyi.fr/fr/', 'https://google.com/?q=youkyi.fr', 'https://notyoukyi.fr/', 'https://youkyi.fr.evil.com/', 'http://youkyi.fr/'])
    assert(!isFromYoukyi(ko, own), ko);
});
