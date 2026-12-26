import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { gate } from './content';
import { createFlow, layout, NODES } from './flow.js';

type Kind = keyof typeof gate.tries;
const COLORS = ['series-1', 'series-2', 'series-3', 'risk', 'verified', 'bg', 'text'] as const;

export function FlowScene() {
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flow = useRef<any>(null);
  // En mouvement réduit, la scène attend : le visiteur la lance s'il le veut.
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [said, setSaid] = useState('');
  const running = useRef(playing);
  running.current = playing;

  useEffect(() => {
    const box = scene.current!, c = canvas.current!, g = c.getContext('2d')!;
    const at = (name: string) => box.querySelector<HTMLElement>(`[data-at=${name}]`)!;
    let color = {} as Record<(typeof COLORS)[number], string>;
    let frame = 0, last = 0, turn = 0, story = 0, wait = 0.4, visible = true;

    const resize = () => {
      const w = box.clientWidth, h = box.clientHeight, d = Math.min(2, devicePixelRatio);
      if (!w || (flow.current?.w === w && flow.current?.h === h)) return;
      const geo = layout(w, h);
      flow.current = Object.assign(createFlow(geo), { w, h });
      c.width = w * d; c.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      const put = (name: string, x: number, y: number) => { const s = at(name).style; s.left = x + 'px'; s.top = y + 'px'; };
      const { gate: u, half, lanes } = geo; const top = (i: number) => lanes[i] - half - 66;
      if (geo.vertical) {
        put('lane0', 0, 0); put('lane1', w, 0);
        put('gate0', 0, u + h * 0.075); put('gate1', w, u + h * 0.075);
        put('site0', 0, geo.boxes[0].u1 + 6); put('site1', w, geo.boxes[1].u1 + 6);
      } else {
        [0, 1].forEach((i) => { put('lane' + i, 0, top(i)); put('gate' + i, u - 2, top(i)); put('site' + i, geo.door, top(i)); });
      }
      box.dataset.vertical = String(geo.vertical);
    };

    const draw = () => {
      const f = flow.current, geo = f.geo, { vertical, gate, door, half, lanes } = geo;
      const P = (u: number, v: number): [number, number] => (vertical ? [v, u] : [u, v]);
      const line = (...points: [number, number][]) => { g.beginPath(); points.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](...P(u, v))); g.stroke(); };
      const dot = (u: number, v: number, r: number) => { g.beginPath(); g.arc(...P(u, v), r, 0, 7); g.fill(); };
      if (turn++ % 20 === 0) { // le thème peut changer à tout moment
        const s = getComputedStyle(box);
        color = Object.fromEntries(COLORS.map((k) => [k, s.getPropertyValue('--yk-' + k)])) as typeof color;
      }
      const lane = [color['series-1'], color['series-2']], teal = color['series-3'], red = color.risk;
      g.clearRect(0, 0, f.w, f.h);
      g.lineCap = g.lineJoin = 'round';

      // Les liaisons chiffrées : deux traits, comme sur le schéma.
      g.lineWidth = 1.5; g.globalAlpha = 0.45;
      [0, 1].forEach((i) => {
        g.strokeStyle = lane[i];
        for (const side of [-9, 9]) line([geo.funnel, lanes[i] + side], [door - 3, lanes[i] + side]);
      });
      g.globalAlpha = 1;

      // Les deux serveurs, chacun ouvert sur sa seule porte, et le site dedans.
      geo.boxes.forEach((b: { u0: number; u1: number; v0: number; v1: number }, i: number) => {
        const [x0, y0] = P(b.u0, b.v0), [x1, y1] = P(b.u1, b.v1);
        g.strokeStyle = teal; g.lineWidth = 3;
        g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 18); g.stroke();
        g.strokeStyle = color.bg; g.lineWidth = 6; line([b.u0, lanes[i] - 12], [b.u0, lanes[i] + 12]);
        g.fillStyle = teal;
        geo.cells[i].forEach((cell: { u: number; v: number }, k: number) => { const lit = f.lit[i][k]; g.globalAlpha = 0.2 + 0.8 * lit; dot(cell.u, cell.v, 2.2 + 3 * lit); });
        g.globalAlpha = 1;
      });
      for (const s of f.scars) {
        const k = 1 - s.t / 0.9, b = geo.boxes[0];
        g.globalAlpha = k; g.strokeStyle = red; g.lineWidth = 3 + 3 * k;
        line([Math.max(b.u0 + 18, s.u - 26), b.v0], [Math.min(b.u1 - 18, s.u + 26), b.v0]);
      }

      // Les demandes.
      for (const p of f.dots) {
        // La demande racontée se détache ; les autres restent en fond.
        g.globalAlpha = (p.star || p.bad ? 1 : p.passed ? 0.7 : 0.38) * (p.direct ? 1 : Math.min(1, Math.max(0, (p.u + 8) / 60)));
        g.fillStyle = p.seen ? red : p.passed ? teal : lane[p.lane];
        dot(p.u, p.v, p.star ? 7 : 3.2);
      }
      g.fillStyle = red;
      for (const s of f.shards) { g.globalAlpha = 1 - s.t / s.life; dot(s.u, s.v, s.r); }
      g.globalAlpha = 1;

      // Les portes plient sous les chocs, et rougissent là où elles sont touchées.
      f.ropes.forEach((rope: { d: Float32Array; heat: Float32Array }, i: number) => {
        const points = Array.from(rope.d, (d, j): [number, number] => [gate + d, lanes[i] + (half + 10) * (2 * j / (NODES - 1) - 1)]);
        g.strokeStyle = lane[i]; g.lineWidth = 4; line(...points);
        g.strokeStyle = red; g.lineWidth = 5;
        for (let j = 1; j < NODES; j++) { const heat = (rope.heat[j] + rope.heat[j - 1]) / 2; if (heat > 0.03) { g.globalAlpha = heat; line(points[j - 1], points[j]); } }
        g.globalAlpha = 1;
      });

      // Les demandes racontées portent leur phrase.
      g.font = `600 ${vertical ? 13 : 15}px Inter, system-ui, sans-serif`;
      g.textBaseline = 'middle'; g.lineJoin = 'round';
      const say = (text: string, u: number, v: number, ink: string, strike = 0) => {
        const w = g.measureText(text).width, [px, py] = P(u, v);
        const x = Math.max(2, Math.min(f.w - w - 2, px - w / 2)), y = Math.max(12, py - 21);
        g.strokeStyle = color.bg; g.lineWidth = 6; g.strokeText(text, x, y);
        g.fillStyle = ink; g.fillText(text, x, y);
        if (strike) { g.strokeStyle = red; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * strike, y); g.stroke(); }
      };
      for (const p of f.dots) if (p.label && (!vertical || p.u > 84)) say(p.label, p.u, p.v, p.seen ? red : color.text);
      for (const s of f.words) {
        g.globalAlpha = Math.min(1, (1.9 - s.t) * 2.5);
        say(s.text, s.u, s.v, s.ok ? color.verified : red, s.ok ? 0 : Math.min(1, s.t * 4));
        g.globalAlpha = 1;
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      if (running.current) {
        // Une histoire à la fois : la suivante attend que la précédente ait eu sa réponse.
        const f = flow.current;
        if (!f.words.length && !f.dots.some((d: { label?: string; bad: boolean }) => d.label || d.bad) && (wait -= dt) < 0) { const [kind, text] = gate.stories[story++ % gate.stories.length]; flow.current.send(kind, 1, text); wait = 0.7; }
        flow.current.tick(dt);
      }
      draw();
    };
    resize();
    const sizes = new ResizeObserver(resize), seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    sizes.observe(box); seen.observe(box);
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); seen.disconnect(); };
  }, []);

  const attempt = (kind: Kind) => { setPlaying(true); flow.current.send(kind, 20); setSaid(gate.tries[kind][1]); };
  const label = (at: string, [name, detail]: string[]) => (
    <p data-at={at}><b>{name}</b><small>{detail}</small></p>
  );

  return (
    <>
      <div ref={scene} className="ta-scene" aria-hidden="true">
        <canvas ref={canvas} />
        {label('lane0', gate.labels.visitors)}
        {label('lane1', gate.labels.team)}
        {label('gate0', gate.labels.filter)}
        {label('gate1', gate.labels.identity)}
        {label('site0', gate.labels.site)}
        {label('site1', gate.labels.tool)}
      </div>
      <div className="ta-essais">
        <div role="group" aria-label={gate.try}>
          <b>{gate.try}</b>
          {(Object.keys(gate.tries) as Kind[]).map((kind) => (
            <button key={kind} type="button" className="yk-btn yk-btn--secondary yk-btn--sm" onClick={() => attempt(kind)}>{gate.tries[kind][0]}</button>
          ))}
        </div>
        <button type="button" className="yk-btn yk-btn--secondary yk-btn--sm" onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? gate.pause : gate.play}
        </button>
        <p role="status">{said}</p>
      </div>
    </>
  );
}
