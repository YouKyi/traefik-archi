import test from 'node:test';
import assert from 'node:assert/strict';
import { createFlow, layout } from './flow.js';

for (const [name, w, h] of [['paysage', 1312, 500], ['portrait', 358, 760]]) {
  test(`aucune demande refusée n'atteint le serveur (${name})`, () => {
    let seed = 7;
    const flow = createFlow(layout(w, h), () => (seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const kind of ['attack', 'stranger', 'direct']) flow.send(kind, 60, null);
    let most = 0;
    for (let i = 0; i < 60 * 40; i++) {
      flow.tick(1 / 60);
      most = Math.max(most, flow.dots.length + flow.shards.length);
      for (const dot of flow.dots) {
        assert(Number.isFinite(dot.u + dot.v));
        assert(!(dot.bad && (dot.passed || !dot.direct && dot.u > flow.geo.gate)), 'une demande refusée a passé la porte');
      }
      for (const rope of flow.ropes) assert(rope.d.every((d) => Math.abs(d) <= 24));
    }
    assert(flow.refused.every((n) => n >= 60), String(flow.refused));
    assert(flow.arrived > 30, String(flow.arrived));
    assert(most < 1500, String(most));
  });
}
