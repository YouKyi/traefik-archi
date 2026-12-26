// La simulation derrière « Rien n'atteint une application… », sans affichage (dessin : FlowScene.tsx).
// Le flot suit l'axe u ; v le traverse. En paysage u va vers la droite, en portrait vers le bas.
export const NODES = 30; // points d'une porte, qui plie comme une corde sous les chocs

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export function layout(width, height) {
  const vertical = width < 700;
  const L = vertical ? height : width;
  const B = vertical ? width : height;
  const gate = L * (vertical ? 0.34 : 0.4);
  const door = L * (vertical ? 0.72 : 0.77);
  const lanes = (vertical ? [0.25, 0.75] : [0.3, 0.78]).map((k) => k * B);
  const half = B * (vertical ? 0.19 : 0.145);
  // Un serveur par chemin : le site public dans la DMZ, le site interne dans le LAN.
  const wall = vertical ? 64 : half + 10;
  const end = L - (vertical ? 48 : 2); // en portrait, le nom du site s'écrit sous son serveur
  const boxes = lanes.map((v) => ({ u0: door, u1: end, v0: v - wall, v1: v + wall }));
  const cols = Math.floor((end - door - 40) / 17);
  const rows = Math.floor((2 * wall - 36) / 17);
  const cells = lanes.map((v) => Array.from({ length: cols * rows }, (_, i) => ({
    u: (door + end) / 2 + ((i % cols) - (cols - 1) / 2) * 17,
    v: v + (Math.floor(i / cols) - (rows - 1) / 2) * 17,
  })));
  const funnel = gate + L * 0.1;
  // La demi-largeur d'un chemin : large avant la porte, serré dans la liaison chiffrée.
  const spread = (u) => 5 + (half - 5) * (1 - smooth((u - gate) / (funnel - gate)));
  return { vertical, L, B, gate, door, funnel, lanes, half, boxes, cells, spread };
}

export function createFlow(geo, random = Math.random) {
  const { L, vertical, gate, door, boxes, half, lanes } = geo;
  const pace = vertical ? 0.62 : 1;
  const flow = {
    geo,
    dots: [], shards: [], words: [], scars: [],
    ropes: lanes.map(() => ({ d: new Float32Array(NODES), w: new Float32Array(NODES), heat: new Float32Array(NODES) })),
    lit: geo.cells.map((cells) => new Float32Array(cells.length)),
    refused: [0, 0, 0], // filtre, identité, serveur
    arrived: 0,
  };
  const between = (a, b) => a + random() * (b - a);

  function send(kind, count = 1, label = null) {
    for (let i = 0; i < count; i++) {
      const wave = count > 1;
      const bad = kind !== 'visitor' && kind !== 'member';
      if (kind === 'direct') {
        // Depuis Internet, seul le serveur de la DMZ est à portée.
        flow.dots.push({ star: !!label, direct: true, bad, seen: true, label, u: between(door + (vertical ? 24 : 130), boxes[0].u1 - 24), v: -between(0, wave ? 260 : 0), s: label ? (vertical ? 16 : 45) : between(110, 170) });
      } else {
        const lane = kind === 'visitor' || kind === 'attack' ? 0 : 1;
        flow.dots.push({ star: !!label, lane, bad, seen: wave && bad, label, o: label ? between(-0.45, 0.45) : between(-1, 1), a: random() * 7, u: wave ? -between(0, L * 0.3) : -8, v: lanes[lane], s: (label ? 115 : wave ? between(140, 200) : between(90, 120)) * pace });
      }
    }
  }

  function refuse(dot, place) {
    dot.gone = true;
    flow.refused[place]++;
    if (dot.label) flow.words.push({ text: dot.label, u: dot.u, v: dot.v, t: 0, ok: false });
    if (place === 2) flow.scars.push({ u: dot.u, t: 0 });
    else {
      const rope = flow.ropes[place];
      const at = ((dot.v - lanes[dot.lane]) / (half + 10) + 1) / 2 * (NODES - 1);
      for (let j = 1; j < NODES - 1; j++) {
        const k = Math.exp(-(((j - at) / 1.7) ** 2));
        rope.w[j] = clamp(rope.w[j] + k * (dot.label ? 420 : 230), -620, 620);
        rope.heat[j] = Math.min(1, rope.heat[j] + k);
      }
    }
    for (let i = 0; i < (dot.label ? 14 : 4); i++) {
      const back = between(40, 210), side = between(-120, 120);
      flow.shards.push({ u: dot.u, v: dot.v, du: dot.direct ? side : -back, dv: dot.direct ? -back : side, t: 0, life: between(0.45, 1), r: between(0.9, 2.4) });
    }
  }

  let nextVisitor = 0, nextMember = 0;
  function step(dt) {
    // Le fond ne montre que des demandes ordinaires. Les refus viennent des histoires et des essais, un à la fois.
    if ((nextVisitor -= dt) < 0) { nextVisitor = between(0.4, 0.8) / pace; send('visitor'); }
    if ((nextMember -= dt) < 0) { nextMember = between(0.8, 1.4) / pace; send('member'); }

    for (const dot of flow.dots) {
      if (dot.cell !== undefined) { // dans le serveur : rejoindre sa case
        const c = geo.cells[dot.lane][dot.cell], k = 1 - Math.exp(-dt * 5);
        dot.u += (c.u - dot.u) * k; dot.v += (c.v - dot.v) * k;
        if (Math.hypot(c.u - dot.u, c.v - dot.v) < 3) { dot.gone = true; flow.lit[dot.lane][dot.cell] = 1; flow.arrived++; }
        continue;
      }
      if (dot.direct) {
        dot.v += dot.s * dt;
        if (dot.v >= boxes[0].v0 - 4) { dot.v = boxes[0].v0 - 4; refuse(dot, 2); }
        continue;
      }
      dot.u += dot.s * dt * (dot.u > gate ? 1.35 : 1);
      dot.a += dt;
      const end = dot.bad ? gate - 5 : Infinity;
      if (dot.u > end - 65) dot.seen = true;
      dot.u = Math.min(dot.u, end);
      dot.v = lanes[dot.lane] + geo.spread(dot.u) * (dot.o + Math.sin(dot.a * 1.7) * 0.04);
      if (dot.u === end) { refuse(dot, dot.lane); continue; }
      if (dot.label && dot.u >= gate) { flow.words.push({ text: dot.label + ' ✓', u: dot.u, v: dot.v, t: 0, ok: true }); dot.label = null; }
      if (dot.u >= door) { dot.cell = Math.floor(random() * geo.cells[dot.lane].length); dot.passed = true; }
    }
    for (const rope of flow.ropes) {
      const { d, w, heat } = rope;
      for (let j = 1; j < NODES - 1; j++) w[j] += (1500 * (d[j - 1] + d[j + 1] - 2 * d[j]) - 90 * d[j] - 5 * w[j]) * dt;
      for (let j = 1; j < NODES - 1; j++) { d[j] = clamp(d[j] + w[j] * dt, -24, 24); heat[j] *= Math.exp(-dt * 2.4); }
    }
    for (const s of flow.shards) { s.t += dt; s.u += s.du * dt; s.v += s.dv * dt; if (!vertical) s.dv += 340 * dt; }
    for (const x of flow.words) { x.t += dt; if (x.ok) x.u += 26 * dt; }
    for (const x of flow.scars) x.t += dt;
    for (const lit of flow.lit) for (let i = 0; i < lit.length; i++) lit[i] *= Math.exp(-dt * 0.4);
    flow.dots = flow.dots.filter((x) => !x.gone);
    flow.shards = flow.shards.filter((x) => x.t < x.life);
    flow.words = flow.words.filter((x) => x.t < 1.9);
    flow.scars = flow.scars.filter((x) => x.t < 0.9);
  }

  // Pas fixe : la corde reste stable quelle que soit la cadence de l'écran.
  let rest = 0;
  const tick = (dt) => { rest = Math.min(rest + dt, 0.1); while (rest >= 1 / 120) { step(1 / 120); rest -= 1 / 120; } };
  for (let i = 0; i < 14 * 120; i++) step(1 / 120); // la scène s'ouvre déjà peuplée
  flow.refused.fill(0);
  flow.arrived = 0;
  return Object.assign(flow, { send, tick });
}
