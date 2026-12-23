import React, { useEffect, useState } from 'react';
import Svg, { Circle, Ellipse, G, Line, Path } from 'react-native-svg';
import { C } from './theme';
import { calmNow } from './motion';

// A plain moving figure that shows how to do each exercise. Angles in degrees: 0 points down, plus is forward (from the side) or outward (from the front).
const S = x => Math.sin(x * 2 * Math.PI), K = x => Math.cos(x * 2 * Math.PI), half = t => (1 - K(t)) / 2, up = x => Math.max(0, x);
const keys = (t, ...k) => { const n = k.length, i = Math.floor(t * n) % n, f = t * n - Math.floor(t * n), e = f * f * (3 - 2 * f); return k[i].map((v, q) => v + (k[(i + 1) % n][q] - v) * e); };
const MOVE = {
  jog: [.75, t => ({ side: 1, lean: 5, arm: [[-34 * S(t), 88], [34 * S(t), 88]], leg: [[34 * S(t), 14 + 66 * up(-K(t))], [-34 * S(t), 14 + 66 * up(K(t))]], lift: 6 * Math.abs(S(t)) })],
  arms: [2.4, t => ({ side: 1, arm: [[360 * t, 4], [360 * t, 4]], leg: [[3, 3], [-3, 3]] })],
  shoulders: [2, t => ({ shrug: [5 * S(t), -5 * up(-K(t))], arm: [[10, 6], [10, 6]], leg: [[5, 0], [5, 0]] })],
  wrists: [1.3, t => ({ arm: [[24, 100], [24, 100]], hand: 360 * t, leg: [[5, 0], [5, 0]] })],
  side: [1.5, t => ({ x: 26 * S(t), arm: [[40, 45], [40, 45]], leg: [[12 + 14 * Math.abs(K(t)), 16], [12 + 14 * Math.abs(K(t)), 16]], lift: 4 * Math.abs(S(2 * t)) })],
  lunge: [2.8, t => { const d = half(t); return { side: 1, x: -8 * d, arm: [[-26, 82], [-26, 82]], leg: [[4 + 74 * d, 3 + 78 * d], [-4 - 26 * d, 3 + 56 * d]] }; }],
  star: [1.1, t => { const d = half(t); return { arm: [[12 + 148 * d, 8], [12 + 148 * d, 8]], leg: [[4 + 22 * d, 2], [4 + 22 * d, 2]], lift: 18 * Math.abs(S(t)) }; }],
  smash: [1.9, t => { const [a, b, r, l, o] = keys(t, [96, 78, 60, 0, 60], [168, 100, 150, -9, 128], [152, 12, 20, 8, 70], [54, 8, 10, 15, 30], [70, 50, 30, 5, 45]); return { side: 1, lean: l, arm: [[a, b], [o, 34]], racket: r, leg: [[24, 20], [-22, 16]] }; }],
  rally: [1.7, t => { const [a, b, r] = keys(t, [30, 62, 40], [76, 30, 26], [96, 14, 8], [52, 48, 30]); return { side: 1, lean: 7, arm: [[a, b], [38, 60]], racket: r, leg: [[22, 28], [-18, 26]] }; }],
};
const go = ([x, y], a, l) => [x + l * Math.sin(a * Math.PI / 180), y + l * Math.cos(a * Math.PI / 180)];
// A limb that is thicker at one end.
function limb([x1, y1], r1, [x2, y2], r2) { const d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = (y2 - y1) / d, ny = -(x2 - x1) / d, f = v => v.toFixed(1); return `M${f(x1 + nx * r1)} ${f(y1 + ny * r1)}L${f(x2 + nx * r2)} ${f(y2 + ny * r2)}A${r2} ${r2} 0 0 1 ${f(x2 - nx * r2)} ${f(y2 - ny * r2)}L${f(x1 - nx * r1)} ${f(y1 - ny * r1)}A${r1} ${r1} 0 0 1 ${f(x1 + nx * r1)} ${f(y1 + ny * r1)}Z`; }

function draw(p) {
  const side = p.side, hip = [0, 0], neck = go(hip, 180 - (p.lean || 0), 58), out = [];
  const parts = [1, 0].map(far => {
    const m = side ? 1 : far ? -1 : 1, sh = side ? neck : [neck[0] + 17 * m + (p.shrug ? p.shrug[0] * m * .3 : 0), neck[1] + 4 + (p.shrug ? p.shrug[1] - Math.abs(p.shrug[0]) * .6 : 0)], hp = side ? hip : [8 * m, 0];
    const [a, e] = p.arm[far], [h, k] = p.leg[far], el = go(sh, a * m, 33), wr = go(el, (a + e) * m, 29), hd = go(wr, p.hand !== undefined ? p.hand * m : (a + e) * m, 9), kn = go(hp, h * m, 47), an = go(kn, (h - k) * m, 46), toe = side ? go(an, h - k + 82, 15) : go(an, 38 * m, 9);
    return { far, sh, el, wr, hd, hp, kn, an, toe, a: a + e };
  });
  return { neck, parts, low: Math.max(...parts.flatMap(q => [q.an[1], q.toe[1]])) };
}
export function Figure({ move, size = 260, run = true }) {
  const [sec, f] = MOVE[move], [t, setT] = useState(.2);
  useEffect(() => { if (!run || calmNow()) return; let id, last = 0; const s = Date.now() - t * sec * 1000, tick = () => { const n = Date.now(); if (n - last > 30) { last = n; setT(((n - s) / 1000 / sec) % 1); } id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id); }, [move, run]);
  const p = f(t), d = draw(p), skin = '#c4a58b', far = '#a98d76', shirt = C.coral, shirtFar = '#0a5742', short = '#22302d', shortFar = '#18211f', shoe = '#f4f6f5';
  const y = 214 - (p.lift || 0) - d.low, x = 120 + (p.x || 0);
  const L = q => <G key={'l' + q.far}><Path d={limb(q.hp, 10, q.kn, 6.500) + limb(q.kn, 6.500, q.an, 4.200)} fill={q.far && p.side ? far : skin} /><Path d={limb(q.hp, 11.500, [q.hp[0] + (q.kn[0] - q.hp[0]) * .62, q.hp[1] + (q.kn[1] - q.hp[1]) * .62], 10)} fill={q.far && p.side ? shortFar : short} /><Path d={limb([q.kn[0] + (q.an[0] - q.kn[0]) * .72, q.kn[1] + (q.an[1] - q.kn[1]) * .72], 5.200, q.an, 4.600)} fill="#fff" stroke="#d5dcd9" strokeWidth=".6" /><Path d={limb(q.an, 5.500, q.toe, 4)} fill={shoe} stroke="#93a09b" strokeWidth="1" /></G>;
  const A = q => { const mid = [q.sh[0] + (q.el[0] - q.sh[0]) * .55, q.sh[1] + (q.el[1] - q.sh[1]) * .55], c = go(q.hd, q.a + (p.racket || 0), 30), e = go(q.hd, q.a + (p.racket || 0), 47); return <G key={'a' + q.far}>{p.racket !== undefined && !q.far && <G><Line x1={q.hd[0]} y1={q.hd[1]} x2={c[0]} y2={c[1]} stroke="#22302d" strokeWidth="2.600" /><Ellipse cx={e[0]} cy={e[1]} rx="12.500" ry="17" fill="#ffffff55" stroke="#22302d" strokeWidth="2.200" rotation={-(q.a + p.racket)} origin={`${e[0]},${e[1]}`} /></G>}<Path d={limb(q.sh, 6.800, q.el, 4.800) + limb(q.el, 4.800, q.wr, 3.400) + limb(q.wr, 3.600, q.hd, 3.400)} fill={q.far && p.side ? far : skin} /><Path d={limb(q.sh, 8.200, mid, 7.200)} fill={q.far && p.side ? shirtFar : shirt} /></G>; };
  const n = d.neck, head = go(n, 180 - (p.lean || 0), 22);
  return <Svg width={size} height={size} viewBox={p.racket === undefined ? "0 -14 240 246" : "-12 -66 300 298"}><Ellipse cx={x} cy="221" rx={44 - (p.lift || 0)} ry="5" fill="#13201d" opacity=".12" /><G x={x} y={y}>
    {A(d.parts[0])}{L(d.parts[0])}{L(d.parts[1])}
    <Path d={limb([n[0], n[1] + 2], 5, [head[0], head[1] + 6], 5)} fill={skin} />
    <Path d={p.side ? limb([n[0], n[1] + 9], 12, [0, -2], 10.500) : `M${n[0] - 20} ${n[1] + 6}Q${n[0]} ${n[1] - 4} ${n[0] + 20} ${n[1] + 6}L14 2Q0 7 -14 2Z`} fill={shirt} />
    <Ellipse cx={head[0]} cy={head[1]} rx={p.side ? 10.500 : 9.800} ry="12.500" fill={skin} /><Path d={p.side ? `M${head[0] + 8} ${head[1] - 9}Q${head[0] - 2} ${head[1] - 18} ${head[0] - 10} ${head[1] - 6}Q${head[0] - 13} ${head[1] + 4} ${head[0] - 7} ${head[1] + 7}Q${head[0] - 5} ${head[1] - 3} ${head[0] + 8} ${head[1] - 9}Z` : `M${head[0] - 10.500} ${head[1] - 1}Q${head[0] - 11} ${head[1] - 15} ${head[0]} ${head[1] - 15}Q${head[0] + 11} ${head[1] - 15} ${head[0] + 10.500} ${head[1] - 1}Q${head[0] + 7} ${head[1] - 8} ${head[0]} ${head[1] - 8}Q${head[0] - 7} ${head[1] - 8} ${head[0] - 10.500} ${head[1] - 1}Z`} fill="#2a211c" />
    {!p.side && A(d.parts[1])}{p.side ? A(d.parts[1]) : null}</G></Svg>;
}
