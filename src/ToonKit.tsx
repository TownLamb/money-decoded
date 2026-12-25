/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/rules-of-hooks */
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  Arm, back, Big, Burst, Cam, Char, Chalk, Chalkboard, clamp, CoinBurst, ease, GOLD, GREEN, GROUND, H, HANDLE, INK, Lobby, MINT, MoneyRain, Mood, pop, PURPLE, ramp, RED, rnd,
  SCENES, Shop, Sparkles, SpeedLines, Spotlight, Sunset, T, useScene, W,
} from "./ToonPro";
import { PROPS } from "./ToonProps";

/*
 * ToonKit: data-driven Slick & Dex scenes. A scene in episode.json is
 *   { "type": "kit", "bg": "mall", "chars": [...], "items": [...], "tx": [...], "fx": [...], "note": "source" }
 * or one of the ready layouts: board, grid, bars, tip, cta. Times ("at", "t", "out") are fractions of the scene.
 * Used by episodes 012 and later; written by tools/write_batch.py.
 */

type V = { [k: string]: any };
const INTER = "ProInter";
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fitBig = (t: string, size: number, w = 900) => Math.min(size, w / (Math.max(2, t.length) * 0.49));

/* ================= places ================= */
const Floor: React.FC<{ c: string; line?: string; y?: number }> = ({ c, line = "rgba(0,0,0,.18)", y = GROUND }) => (
  <g><rect x={-60} y={y} width={W + 120} height={H - y + 60} fill={c} />{[60, 150, 280, 450].map((d) => <line key={d} x1={-60} x2={W + 60} y1={y + d} y2={y + d} stroke={line} strokeWidth={7} />)}<line x1={-60} x2={W + 60} y1={y} y2={y} stroke={INK} strokeWidth={9} /></g>
);
const Grad: React.FC<{ id: string; a: string; b: string }> = ({ id, a, b }) => (<><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="0.7" stopColor={b} /></linearGradient></defs><rect x={-60} y={-60} width={W + 120} height={H + 120} fill={`url(#${id})`} /></>);
const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M-120 40 Q-170 40 -160 -4 Q-150 -40 -104 -34 Q-90 -90 -24 -84 Q30 -110 66 -54 Q130 -66 140 -10 Q160 40 110 40 Z" fill="#fff" opacity={0.92} />;
const House1: React.FC<{ x: number; y: number; s: number; c: string; r: string }> = ({ x, y, s, c, r }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-120} y={-170} width={240} height={180} fill={c} stroke={INK} strokeWidth={9} /><path d="M-155 -160 L0 -290 L155 -160 Z" fill={r} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><rect x={-84} y={-120} width={60} height={56} fill="#BEE8FF" stroke={INK} strokeWidth={7} /><rect x={20} y={-104} width={58} height={112} fill="#7A4A25" stroke={INK} strokeWidth={7} /></g>
);

const BG: Record<string, React.FC<{ v: V }>> = {
  lobby: ({ v }) => <g><Lobby tint={v.tint} sign={!(v.tx ?? []).length} /><Spotlight x={v.spot ?? 540} /></g>,
  shop: ({ v }) => <Shop menu={!(v.tx ?? []).length} />,
  sunset: () => <Sunset />,
  burst: ({ v }) => <g><Burst c1={v.c1 ?? "#FFD23F"} c2={v.c2 ?? "#FFE680"} /><SpeedLines cx={540} cy={860} /></g>,
  office: () => { const f = useCurrentFrame(); return (
    <g><Grad id="ofw" a="#1B2A4A" b="#2F4B7C" /><rect x={90} y={330} width={900} height={560} rx={14} fill="#0B1633" stroke={INK} strokeWidth={14} />
      {Array.from({ length: 9 }).map((_, i) => { const h = 160 + rnd(i) * 300; return <g key={i}><rect x={100 + i * 98} y={880 - h} width={92} height={h} fill={i % 2 ? "#25407A" : "#1B3165"} />{Array.from({ length: 12 }).map((_, j) => <rect key={j} x={114 + i * 98 + (j % 3) * 24} y={900 - h + Math.floor(j / 3) * 40} width={14} height={20} fill="#FFE27A" opacity={rnd(i * 13 + j) > 0.45 && 900 - h + Math.floor(j / 3) * 40 < 850 ? 0.5 + 0.4 * Math.sin(f / 15 + i + j) : 0} />)}</g>; })}
      <circle cx={840} cy={450} r={50} fill="#FFF3C4" /><path d="M390 330 V890 M690 330 V890" stroke={INK} strokeWidth={12} /><rect x={70} y={890} width={940} height={30} fill="#8A5A2B" stroke={INK} strokeWidth={8} /><Floor c="#5B3F2B" /></g>); },
  mall: () => { const f = useCurrentFrame(); return (
    <g><Grad id="mlw" a="#FF5C8A" b="#FFB3C9" />{Array.from({ length: 10 }).map((_, i) => <rect key={i} x={i * 120} y={0} width={60} height={GROUND} fill="#fff" opacity={0.08} />)}
      {[210, 870].map((x) => <g key={x}><rect x={x - 180} y={640} width={360} height={600} fill="#FFF4DC" stroke={INK} strokeWidth={10} /><rect x={x - 150} y={760} width={300} height={400} fill="#BEE8FF" stroke={INK} strokeWidth={8} /><path d={`M${x - 195} 640 h390 l-26 90 q-28 34 -56 0 q-28 34 -56 0 q-28 34 -56 0 q-28 34 -56 0 q-28 34 -56 0 q-28 30 -58 0 Z`} fill={x < 500 ? "#7A5CFF" : "#22B8A6"} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d={`M${x - 120} 1100 l100 -300`} stroke="#fff" strokeWidth={24} opacity={0.6} /></g>)}
      {Array.from({ length: 11 }).map((_, i) => <path key={i} d={`M${i * 100} 330 l50 78 l50 -78 Z`} fill={[GOLD, "#fff", "#7A5CFF", "#22B8A6"][i % 4]} stroke={INK} strokeWidth={6} transform={`rotate(${Math.sin(f / 10 + i) * 5} ${i * 100 + 50} 330)`} />)}<path d="M-20 330 H1100" stroke={INK} strokeWidth={8} /><Floor c="#F2D9B8" /></g>); },
  home: ({ v }) => (
    <g><Grad id="hmw" a={v.a ?? "#2AA6A0"} b={v.b ?? "#8FE0C8"} />{Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={80 + i * 140} cy={380 + (i % 2) * 90} r={12} fill="#fff" opacity={0.2} />)}
      <rect x={90} y={420} width={300} height={300} fill="#BEE8FF" stroke={INK} strokeWidth={12} /><path d="M240 420 V720 M90 570 H390" stroke={INK} strokeWidth={9} /><path d="M70 400 Q110 560 80 740 H130 Q150 560 140 400 Z M410 400 Q370 560 400 740 H350 Q330 560 340 400 Z" fill="#FF7A59" stroke={INK} strokeWidth={8} />
      <g transform="translate(930 1240)"><rect x={-9} y={-430} width={18} height={430} fill={INK} /><path d="M-90 -400 L-54 -540 H54 L90 -400 Z" fill="#FFE27A" stroke={INK} strokeWidth={9} /><ellipse rx={60} ry={14} fill={INK} /></g>
      <g transform="translate(560 1240)"><rect x={-300} y={-250} width={560} height={200} rx={50} fill="#E2574C" stroke={INK} strokeWidth={10} /><rect x={-340} y={-190} width={90} height={190} rx={40} fill="#C6443B" stroke={INK} strokeWidth={10} /><rect x={210} y={-190} width={90} height={190} rx={40} fill="#C6443B" stroke={INK} strokeWidth={10} /><rect x={-270} y={-120} width={500} height={100} rx={26} fill="#F06D61" stroke={INK} strokeWidth={9} /></g><Floor c="#B9794A" /></g>),
  street: () => { const f = useCurrentFrame(); return (
    <g><Grad id="stw" a="#37B6FF" b="#C9F1FF" /><circle cx={880} cy={440} r={92} fill="#FFE27A" /><Cloud x={((200 + f * 0.7) % 1400) - 150} y={470} /><Cloud x={((800 + f * 0.5) % 1400) - 150} y={620} s={0.7} />
      <path d="M-60 1080 Q260 960 560 1060 Q860 960 1140 1070 V1300 H-60 Z" fill="#7BD36B" stroke={INK} strokeWidth={9} /><House1 x={150} y={1190} s={1.1} c="#FFD98A" r="#D8424F" /><House1 x={540} y={1170} s={0.9} c="#BFD8FF" r="#5B6FD8" /><House1 x={920} y={1190} s={1.1} c="#FFC2D6" r="#22A58F" />
      <Floor c="#4B5163" line="rgba(255,255,255,0)" />{Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 220 - 40} y={1560} width={130} height={18} fill="#FFE27A" />)}</g>); },
  lot: () => { const f = useCurrentFrame(); return (
    <g><Grad id="ltw" a="#FF8A3D" b="#FFD9A0" />{[0, 1].map((r) => <g key={r}><path d={`M-20 ${340 + r * 90} Q540 ${460 + r * 90} 1100 ${340 + r * 90}`} stroke={INK} strokeWidth={6} fill="none" />{Array.from({ length: 13 }).map((_, i) => { const x = i * 86 + 20, y = 340 + r * 90 + 60 * (1 - ((x - 540) / 560) ** 2); return <path key={i} d={`M${x - 28} ${y} h56 l-28 58 Z`} fill={[RED, "#fff", "#3D7BE0", GOLD][(i + r) % 4]} stroke={INK} strokeWidth={5} transform={`rotate(${Math.sin(f / 7 + i) * 8} ${x} ${y})`} />; })}</g>)}
      <rect x={-60} y={880} width={W + 120} height={360} fill="#CFE6F5" stroke={INK} strokeWidth={9} />{[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 262} y={920} width={230} height={280} fill="#8CC9EA" stroke={INK} strokeWidth={8} />)}<rect x={250} y={800} width={580} height={110} rx={16} fill={PURPLE} stroke={INK} strokeWidth={9} /><T x={540} y={876} size={62} color={GOLD}>SLICK MOTORS</T><Floor c="#5A5F70" /></g>); },
  gym: () => (
    <g><Grad id="gyw" a="#243B2F" b="#3F8F62" /><path d="M-60 520 H1140 M-60 560 H1140" stroke={GOLD} strokeWidth={14} opacity={0.8} />{[180, 540, 900].map((x) => <g key={x}><rect x={x - 140} y={640} width={280} height={380} rx={10} fill="#BDE7F5" stroke={INK} strokeWidth={10} /><path d={`M${x - 90} 960 l120 -270`} stroke="#fff" strokeWidth={26} opacity={0.6} /></g>)}
      {[110, 960].map((x) => <g key={x} transform={`translate(${x} 1240)`}><rect x={-10} y={-190} width={20} height={190} fill={INK} /><rect x={-80} y={-190} width={160} height={16} fill={INK} />{[-66, -30, 30, 66].map((d, i) => <circle key={d} cx={d} cy={-182} r={i % 3 ? 30 : 42} fill={i % 2 ? RED : "#3D7BE0"} stroke={INK} strokeWidth={7} />)}</g>)}<Floor c="#2C3440" line="rgba(255,255,255,.08)" /></g>),
  airport: () => { const f = useCurrentFrame(); return (
    <g><Grad id="apw" a="#2E7BE8" b="#BFE8FF" /><Cloud x={((100 + f * 1.4) % 1500) - 200} y={520} /><Cloud x={((900 + f) % 1500) - 200} y={700} s={0.8} /><Cloud x={((500 + f * 0.8) % 1500) - 200} y={860} s={0.6} />{[0, 360, 720, 1080].map((x) => <rect key={x} x={x - 12} y={320} width={24} height={760} fill="#E4E9F6" stroke={INK} strokeWidth={7} />)}<rect x={-60} y={300} width={W + 120} height={40} fill="#E4E9F6" stroke={INK} strokeWidth={8} /><rect x={-60} y={1060} width={W + 120} height={180} fill="#E4E9F6" stroke={INK} strokeWidth={8} /><Floor c="#8FA3C4" /></g>); },
  show: () => { const f = useCurrentFrame(); return (
    <g><Grad id="shw" a="#3A0D5E" b="#A3268F" />{Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M540 300 L${-300 + i * 150} 1300 L${-225 + i * 150} 1300 Z`} fill="#fff" opacity={0.06} />)}<path d="M-60 -60 H220 Q160 700 40 1240 H-60 Z M1140 -60 H860 Q920 700 1040 1240 H1140 Z" fill="#C41F3E" stroke={INK} strokeWidth={10} /><path d="M60 0 Q60 600 0 1100 M140 0 Q130 600 40 1000 M1020 0 Q1020 600 1080 1100 M940 0 Q950 600 1040 1000" stroke="#8E1230" strokeWidth={12} fill="none" />
      {Array.from({ length: 13 }).map((_, i) => <circle key={i} cx={i * 90} cy={1240} r={20} fill={(Math.floor(f / 6) + i) % 2 ? "#FFF1A8" : GOLD} stroke={INK} strokeWidth={6} />)}<Floor c="#6A2A8C" y={1262} /></g>); },
  tax: () => (
    <g><Grad id="txw" a="#4B7FC9" b="#D6E8FF" /><path d="M40 640 L540 400 L1040 640 Z" fill="#F6F0E2" stroke={INK} strokeWidth={11} strokeLinejoin="round" /><circle cx={540} cy={560} r={46} fill={GOLD} stroke={INK} strokeWidth={8} /><T x={540} y={582} size={60}>%</T><rect x={60} y={640} width={960} height={60} fill="#EADFC6" stroke={INK} strokeWidth={10} />{[130, 330, 540, 750, 950].map((x) => <g key={x}><rect x={x - 46} y={700} width={92} height={500} fill="#FFFaf0" stroke={INK} strokeWidth={9} /><path d={`M${x - 16} 720 V1190 M${x + 16} 720 V1190`} stroke="#D3C6A4" strokeWidth={9} /></g>)}<rect x={20} y={1196} width={1040} height={44} fill="#EADFC6" stroke={INK} strokeWidth={9} /><Floor c="#A9B7CF" /></g>),
  miami: () => { const f = useCurrentFrame(); return (
    <g><Grad id="miw" a="#18C6C0" b="#FFE3C2" /><circle cx={220} cy={470} r={80} fill="#FFF1A8" /><Cloud x={((700 + f * 0.6) % 1400) - 150} y={480} s={0.8} />{[[120, 300, "#FF8FB1"], [330, 440, "#FFD98A"], [560, 360, "#8FD3FF"], [790, 480, "#C9A7FF"], [990, 320, "#FFB08A"]].map(([x, h, c]: any, i) => <g key={i}><rect x={x - 100} y={1240 - h - 100} width={200} height={h + 100} rx={16} fill={c} stroke={INK} strokeWidth={9} />{Array.from({ length: 9 }).map((_, j) => <rect key={j} x={x - 74 + (j % 3) * 54} y={1180 - h + Math.floor(j / 3) * 74} width={36} height={44} fill="#E9FBFF" stroke={INK} strokeWidth={5} />)}</g>)}
      {[40, 1046].map((x, i) => <g key={x} transform={`translate(${x} 1260)`}><path d="M0 0 Q20 -260 0 -470" stroke={INK} strokeWidth={42} fill="none" /><path d="M0 0 Q20 -260 0 -470" stroke="#A9713D" strokeWidth={26} fill="none" />{[-150, -110, -60, -20, 20].map((a) => <path key={a} d="M0 0 Q90 -50 190 30 Q90 0 0 0 Z" fill="#1E9E5C" stroke={INK} strokeWidth={7} transform={`translate(0 -470) rotate(${a + Math.sin(f / 14 + i) * 4})`} />)}</g>)}<Floor c="#F2D59B" /></g>); },
  callroom: () => { const f = useCurrentFrame(); return (
    <g><Grad id="crw" a="#07130F" b="#0F3A2C" />{Array.from({ length: 6 }).map((_, i) => <g key={i} transform={`translate(${200 + (i % 3) * 340} ${470 + Math.floor(i / 3) * 270})`}><rect x={-145} y={-100} width={290} height={200} rx={14} fill="#0A1F18" stroke="#2EE59D" strokeWidth={6} opacity={0.9} />{Array.from({ length: 5 }).map((_, j) => <rect key={j} x={-120} y={-74 + j * 32} width={60 + rnd(i * 9 + j + Math.floor(f / 8)) * 170} height={12} fill="#2EE59D" opacity={0.6} />)}</g>)}<Floor c="#0C211A" line="rgba(46,229,157,.2)" /></g>); },
  kitchen: () => (
    <g><Grad id="ktw" a="#FFD166" b="#FFF0C2" />{Array.from({ length: 48 }).map((_, i) => <rect key={i} x={(i % 8) * 140 - 20} y={700 + Math.floor(i / 8) * 60} width={130} height={52} rx={6} fill="#fff" opacity={0.55} />)}<rect x={-60} y={340} width={420} height={240} fill="#3FA7A0" stroke={INK} strokeWidth={10} /><rect x={720} y={340} width={420} height={240} fill="#3FA7A0" stroke={INK} strokeWidth={10} /><path d="M150 340 V580 M930 340 V580" stroke={INK} strokeWidth={8} /><rect x={400} y={400} width={280} height={230} fill="#BEE8FF" stroke={INK} strokeWidth={11} /><path d="M540 400 V630" stroke={INK} strokeWidth={8} /><rect x={-60} y={1010} width={W + 120} height={44} fill="#8A5A2B" stroke={INK} strokeWidth={9} /><rect x={-60} y={1054} width={W + 120} height={186} fill="#3FA7A0" stroke={INK} strokeWidth={9} /><Floor c="#D98C5F" /></g>),
  roof: () => { const f = useCurrentFrame(); return (
    <g><Grad id="rfw" a="#1A1147" b="#6B3FA0" />{Array.from({ length: 34 }).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={300 + rnd(i + 70) * 600} r={2 + rnd(i + 5) * 4} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f / 14 + i))} />)}<circle cx={830} cy={470} r={90} fill="#FFF3C4" />{Array.from({ length: 10 }).map((_, i) => { const h = 200 + rnd(i + 4) * 280; return <rect key={i} x={i * 112 - 20} y={1240 - h} width={106} height={h} fill={i % 2 ? "#2C1B66" : "#231455"} stroke={INK} strokeWidth={6} />; })}{Array.from({ length: 40 }).map((_, i) => <rect key={`w${i}`} x={(i % 10) * 112 + 6 + rnd(i) * 50} y={1080 + Math.floor(i / 10) * 40} width={16} height={20} fill={GOLD} opacity={0.6} />)}<Floor c="#3E3A5C" /></g>); },
};

/* ================= acting ================= */
const POSE: Record<string, [number, number, number, number]> = {
  idle: [12, 8, 12, 8], hips: [48, -98, 48, -98], shrug: [48, 62, 48, 62], up: [150, 12, 150, 12], upR: [48, -98, 150, 10], upL: [150, 10, 48, -98], right: [48, -98, 92, -4], left: [92, -4, 48, -98],
  give: [14, 8, 74, 14], giveL: [74, 14, 14, 8], hat: [48, -98, 128, 88], rub: [28, -84, 28, -84], cheeks: [138, 84, 138, 84], hold: [40, 66, 40, 66], holdR: [14, 8, 46, 76], call: [30, 20, 118, 82], reach: [86, 6, 86, 6], think: [30, -70, 52, 104], fly: [96, 0, 96, 0], shh: [12, 8, 60, -170],
};
const track = <X,>(list: [number, X][], k: number): { cur: X; prev: X; at: number } => { let i = 0; list.forEach(([t], j) => { if (k >= t) i = j; }); return { cur: list[i][1], prev: list[Math.max(0, i - 1)][1], at: list[i][0] }; };

const Actor: React.FC<{ c: V; i: number }> = ({ c, i }) => {
  const f = useCurrentFrame();
  const { frames, mouth, voiceStart, who } = useScene();
  const k = f / frames;
  const talk = who === c.w ? mouth[f - voiceStart] ?? 0 : 0;
  const poses: [number, string][] = typeof c.p === "string" ? [[0, c.p]] : c.p ?? [[0, "idle"]];
  const { cur, prev, at } = track(poses, k);
  const pt = at === 0 ? 1 : interpolate(f, [at * frames, at * frames + 9], [0, 1], { ...clamp, easing: back });
  const A = POSE[prev] ?? POSE.idle, B = POSE[cur] ?? POSE.idle;
  const g = talk * 9;
  const beat = Math.sin(f / 5 + i) * g;
  const m = [0, 1, 2, 3].map((j) => lerp(A[j], B[j], pt));
  const armL: Arm = { sh: m[0] + beat, el: m[1] + beat * 0.8 }, armR: Arm = { sh: m[2] - beat, el: m[3] - beat * 0.8 };
  const moods: [number, Mood][] = typeof c.m === "string" ? [[0, c.m as Mood]] : c.m ?? [[0, "neutral"]];
  const mood = track(moods, k).cur;
  let x = c.x ?? 540, y = c.y ?? GROUND, s = c.s ?? 0.74;
  let lean = c.lean ?? 0, sq = 0, walk = 0;
  if (c.to) { const p = interpolate(k, c.t ?? [0, 1], [0, 1], { ...clamp, easing: c.lin ? undefined : ease }); x = lerp(x, c.to[0], p); y = lerp(y, c.to[1] ?? y, p); s = lerp(s, c.to[2] ?? s, p); if (c.stride && p > 0 && p < 1) walk = 0.45; }
  const inn = ramp(f, (c.at ?? 0) * frames, (c.at ?? 0) * frames + 10);
  if (c.in === "left") x -= (1 - inn) * 800; if (c.in === "right") x += (1 - inn) * 800; if (c.in === "up") y += (1 - inn) * 900;
  if (c.in === "drop") { const d = f - (c.at ?? 0) * frames; const q = interpolate(d, [0, 7], [0, 1], clamp); y -= (1 - q * q) * 1300; if (d >= 7 && d < 26) sq = 0.16 * Math.exp(-(d - 7) / 5) * Math.cos((d - 7) * 0.75); }
  if (c.act === "run") { walk = 0.62; y -= Math.abs(Math.sin(f * 0.31)) * 18; lean += 6; }
  if (c.act === "hop") { const h = Math.abs(Math.sin(f / 5)); y -= h * 46; sq = h < 0.15 ? 0.07 : 0; }
  if (c.act === "shake") x += Math.sin(f * 1.7) * 6;
  if (c.act === "float") { y += Math.sin(f / 10) * 22; lean += Math.sin(f / 13) * 5; }
  if (c.act === "sway") lean += Math.sin(f / 8) * 5;
  if (c.act === "laugh") { sq = Math.sin(f * 1.1) * 0.02; lean += Math.sin(f / 4) * 3; }
  if (c.act === "fall") { const d = Math.max(0, k - (c.fall ?? 0.55)) * frames; y += d * d * 1.7; lean += d * 1.5; if (d > 0 && d < 1) sq = 0.1; }
  const Hold = c.hold ? PROPS[c.hold.p] : null;
  const hold = Hold ? (hx: number, hy: number) => <g transform={`translate(${hx + (c.hold.dx ?? 0)} ${hy + (c.hold.dy ?? -20)}) scale(${(c.flip ? -1 : 1) * (c.hold.s ?? 0.5)} ${c.hold.s ?? 0.5}) rotate(${(c.hold.r ?? 0) + Math.sin(f / 9) * 3})`}><Hold {...c.hold} f={f} k={k} /></g> : undefined;
  if (k < (c.at ?? 0)) return null;
  return <Char id={`${c.w}${i}`} who={c.w} x={x} y={y} s={s} mood={mood} look={c.look ?? [0, 0]} armL={armL} armR={armR} flip={c.flip} lean={lean} sq={sq} walk={walk} sweat={c.sweat} outfit={c.fit} tilt={c.tilt} holdR={c.hand === "L" ? undefined : hold} holdL={c.hand === "L" ? hold : undefined} />;
};

const Item: React.FC<{ v: V; i: number }> = ({ v, i }) => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const k = f / frames, at = v.at ?? 0;
  const P = PROPS[v.p];
  if (!P || k < at || (v.out && k > v.out)) return null;
  let x = v.x, y = v.y, s = v.s ?? 1, r = v.r ?? 0;
  const e = at === 0 && !v.in ? 1 : pop(f, at * frames, 12), q = ramp(f, at * frames, at * frames + 11);
  let sc = 1;
  if (v.in === "left") x -= (1 - q) * 1000; else if (v.in === "right") x += (1 - q) * 1000; else if (v.in === "top") y -= (1 - interpolate(f, [at * frames, at * frames + 8], [0, 1], clamp) ** 2) * 1300; else sc = e;
  if (v.to) { const p = interpolate(k, Array.isArray(v.t) ? v.t : v.tw ?? [0, 1], [0, 1], { ...clamp, easing: v.lin ? undefined : ease }); x = lerp(x, v.to[0], p); y = lerp(y, v.to[1] ?? y, p) - Math.sin(p * Math.PI) * (v.arc ?? 0); s = lerp(s, v.to[2] ?? s, p); r += (v.spin ?? 0) * p; }
  if (v.bob) y += Math.sin(f / 9 + i) * 10 * v.bob;
  if (v.wob) r += Math.sin(f / 7 + i) * 4 * v.wob;
  if (v.shake) x += Math.sin(f * 1.9) * 5;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * sc * (v.flip ? -1 : 1)} ${s * sc})`}><P {...v} t={Array.isArray(v.t) ? undefined : v.t} i={i} f={f} k={interpolate(k, [at, 1], [0, 1], clamp)} pct={interpolate(k, [at + 0.05, Math.min(1, at + 0.65)], [0, 1], clamp)} open={v.open ? ramp(f, v.open * frames, v.open * frames + 12) : 0} /></g>;
};

const countText = (t: string, p: number) => { if (p >= 1) return t; const m = t.match(/[\d,.]+/); if (!m) return t; const n = parseFloat(m[0].replace(/,/g, "")), dec = (m[0].split(".")[1] ?? "").length; return t.replace(m[0], (n * p).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })); };
const Txt: React.FC<{ v: V }> = ({ v }) => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const at = (v.at ?? 0) * frames, p = v.at ? pop(f, at, 10) : 1;
  if (f < at || (v.out && f > v.out * frames)) return null;
  const x = v.x ?? 540, y = v.y ?? 480, c = v.c ?? "#fff", w = v.w ?? 940;
  const t = v.count ? countText(v.t, interpolate(f, [at, at + v.count * frames], [0, 1], { ...clamp, easing: ease })) : v.t;
  if (v.k === "big") return <Big x={x} y={y} size={fitBig(v.t, v.size ?? 205, w)} text={t} rot={(v.r ?? -3) + Math.sin(f / 9) * 1.4} s={p} fill={v.fill ?? "url(#gold)"} side={v.side ?? "#7A3E00"} />;
  if (v.k === "pill") { const sz = Math.min(v.size ?? 50, (w - 80) / (v.t.length * 0.5)); const pw = v.t.length * sz * 0.47 + 80; return <g transform={`translate(${x} ${y}) scale(${p}) rotate(${v.r ?? 0})`}><rect x={-pw / 2} y={-sz * 0.85} width={pw} height={sz * 1.7} rx={sz * 0.8} fill={v.bg ?? RED} stroke={INK} strokeWidth={8} /><T x={0} y={sz * 0.37} size={sz} color={c}>{t}</T></g>; }
  if (v.k === "bubble") { const lines: string[] = v.t.split("|"); const sz = v.size ?? 60; const bw = Math.max(...lines.map((l) => l.length)) * sz * 0.47 + 90, bh = lines.length * sz * 1.12 + 56; const d = v.tail ?? 0; return <g transform={`translate(${x} ${y}) scale(${p}) rotate(${v.r ?? 0})`}><path d={`M${-bw / 2 + 30} ${-bh / 2} H${bw / 2 - 30} q30 0 30 30 V${bh / 2 - 30} q0 30 -30 30 H${d + 40} L${d * 1.5} ${bh / 2 + 62} L${d - 16} ${bh / 2} H${-bw / 2 + 30} q-30 0 -30 -30 V${-bh / 2 + 30} q0 -30 30 -30 Z`} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />{lines.map((l, i) => <T key={i} x={0} y={-bh / 2 + 28 + sz * 0.93 + i * sz * 1.12} size={sz} color={v.c ?? INK}>{l}</T>)}</g>; }
  return <g transform={`translate(${x} ${y}) scale(${p})`}><T x={0} y={0} size={Math.min(v.size ?? 60, w / (v.t.length * (v.k === "sub" ? 0.62 : 0.48)))} color={c} stroke={INK} sw={v.k === "sub" ? 11 : 15} font={v.k === "sub" ? INTER : "ProAnton"} weight={v.k === "sub" ? 900 : undefined}>{t}</T></g>;
};

const Fx: React.FC<{ v: V }> = ({ v }) => {
  const { frames } = useScene();
  const f = useCurrentFrame();
  const at = Math.round((v.at ?? 0) * frames);
  if (v.k === "rain") return <MoneyRain n={v.n ?? 14} from={at} speed={v.sp ?? 0.8} />;
  if (v.k === "coins") return <CoinBurst x={v.x ?? 540} y={v.y ?? 800} at={at} n={v.n ?? 16} />;
  if (v.k === "spark") return <Sparkles pts={[[150, 440], [930, 430], [890, 690], [190, 700], [540, 380]]} color={v.c ?? GOLD} />;
  if (v.k === "suck") { if (f < at) return null; return <g>{Array.from({ length: 12 }).map((_, i) => { const t = ((f - at + i * 5) % 50) / 50; const x = lerp(v.a[0], v.b[0], t * t), y = lerp(v.a[1], v.b[1], t) - Math.sin(t * Math.PI) * 120 + Math.sin(i * 9) * 50 * (1 - t); const B = PROPS.bill; return <g key={i} transform={`translate(${x} ${y}) rotate(${f * 6 + i * 40}) scale(${0.7 - t * 0.35})`}><B f={f} k={0} /></g>; })}</g>; }
  if (v.k === "dark") return <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#000" opacity={v.o ?? 0.4} />;
  if (v.k === "hole") return <g><ellipse cx={v.x} cy={GROUND + 4} rx={170 * pop(f, at, 8)} ry={34 * pop(f, at, 8)} fill="#0A0018" stroke={INK} strokeWidth={8} /></g>;
  return null;
};

const Note: React.FC<{ t?: string }> = ({ t }) => t ? <T x={540} y={1296} size={Math.min(27, 1000 / (t.length * 0.6))} color="#fff" stroke={INK} sw={8} font={INTER} weight={800}>{t.toUpperCase()}</T> : null;
const Stage: React.FC<{ v: V; children?: React.ReactNode }> = ({ v, children }) => {
  const { frames } = useScene();
  const B = BG[v.bg] ?? BG.lobby;
  const back2 = (v.items ?? []).filter((i: V) => !i.front), front = (v.items ?? []).filter((i: V) => i.front);
  return (
    <><Cam z0={v.z0 ?? 1} z1={v.z1 ?? 1.06} cy={v.cy ?? 800} punch={(v.punch ?? []).map((p: number) => Math.round(p * frames))}>
      <B v={v} />
      {(v.fx ?? []).filter((x: V) => !x.front).map((x: V, i: number) => <Fx key={i} v={x} />)}
      {children}
      {back2.map((x: V, i: number) => <Item key={i} v={x} i={i} />)}
      {(v.chars ?? []).map((c: V, i: number) => <Actor key={i} c={c} i={i} />)}
      {front.map((x: V, i: number) => <Item key={i} v={x} i={i} />)}
      {(v.tx ?? []).map((x: V, i: number) => <Txt key={i} v={x} />)}
      {(v.fx ?? []).filter((x: V) => x.front).map((x: V, i: number) => <Fx key={i} v={x} />)}
    </Cam><Note t={v.note} /></>
  );
};
const useV = () => (useScene().visual ?? {}) as V;
const Kit: React.FC = () => <Stage v={useV()} />;

/* ================= ready layouts ================= */
const Board: React.FC = () => {
  const v = useV(), f = useCurrentFrame(), { frames } = useScene();
  const lines: string[][] = v.lines ?? [];
  const fin = Math.round(frames * (v.fin ?? 0.64));
  return (
    <><Cam z0={1} z1={1.05} cy={760} punch={[fin + 6]}>
      <Chalkboard>
        {lines.map((l, i) => { const at = Math.round(frames * (0.02 + (i * ((v.fin ?? 0.64) - 0.1)) / lines.length)); const sz = Math.min(66, 520 / (l[0].length * 0.46)); return <g key={i}><Chalk x={120} y={462 + i * 96} size={sz} text={l[0]} at={at} color={l[2] === "r" ? "#FFB3B3" : l[2] === "g" ? "#B6FFD6" : undefined} />{f > at + l[0].length * 1.4 && <T x={960} y={462 + i * 96} size={Math.min(72, 330 / (l[1].length * 0.46))} anchor="end" color={l[2] === "r" ? "#FF8A8A" : l[2] === "g" ? MINT : "#F4F1E6"}>{l[1]}</T>}</g>; })}
        <path d={`M110 ${492 + (lines.length - 1) * 96} L${110 + 860 * ramp(f, fin - 8, fin)} ${492 + (lines.length - 1) * 96}`} stroke="#F4F1E6" strokeWidth={8} strokeLinecap="round" opacity={f > fin - 8 ? 1 : 0} />
        {f >= fin && <Big x={v.tx0 ?? 440} y={v.ty ?? 930} size={fitBig(v.total, 190, 620)} text={v.total} s={pop(f, fin, 10)} rot={-3} fill={v.good ? "url(#greeng)" : "url(#gold)"} side={v.good ? "#0A4A2C" : "#7A3E00"} />}
        {f >= fin && v.sub && <T x={v.tx0 ?? 440} y={(v.ty ?? 930) + 74} size={Math.min(44, 620 / (v.sub.length * 0.5))} color="#F4F1E6">{v.sub}</T>}
      </Chalkboard>
      <Actor c={{ w: "slick", x: 890, y: GROUND + 20, s: 0.6, m: v.m ?? "smirk", look: [-0.8, -0.3], p: [[0, "left"], [v.fin ?? 0.64, "upL"]], ...v.char }} i={0} />
    </Cam><Note t={v.note} /></>
  );
};

const People: React.FC = () => {
  const v = useV(), f = useCurrentFrame(), { frames } = useScene();
  const n = v.n ?? 10, hot = v.hot ?? 1, cols = v.cols ?? 5, gap = 720 / cols;
  const lit = ramp(f, frames * 0.2, frames * 0.45);
  return (
    <Stage v={{ ...v, fx: [{ k: "dark", o: v.o ?? 0.25 }, ...(v.fx ?? [])] }}>
      {Array.from({ length: n }).map((_, i) => { const on = i < hot, c = on ? interpolate(lit, [i / Math.max(hot, 1) * 0.7, i / Math.max(hot, 1) * 0.7 + 0.3], [0, 1], clamp) : 0; return (
        <g key={i} transform={`translate(${(v.gx ?? 540) - 360 + gap / 2 + (i % cols) * gap} ${(v.gy ?? 700) + Math.floor(i / cols) * (v.rg ?? 150) - Math.abs(Math.sin(f / 5 + i)) * 12 * c}) scale(${v.gs ?? 1.15})`}>
          {on && <circle r={62} fill={GOLD} opacity={0.4 * c} />}<circle cy={-24} r={22} fill={c > 0.5 ? "#F4C6A0" : "#8E88A6"} stroke={INK} strokeWidth={6} /><path d="M-34 44 Q-34 2 0 2 Q34 2 34 44 Z" fill={c > 0.5 ? (v.hc ?? RED) : "#6A6482"} stroke={INK} strokeWidth={6} /></g>); })}
    </Stage>
  );
};

const Bars: React.FC = () => {
  const v = useV(), f = useCurrentFrame(), { frames } = useScene();
  const bs: V[] = v.bars, w = Math.min(230, 570 / bs.length), base = v.base ?? 1130, cx = v.cx ?? 420;
  return (
    <Stage v={v}>
      <rect x={cx - (bs.length * (w + 40)) / 2 - 20} y={base} width={bs.length * (w + 40) + 40} height={22} rx={10} fill={INK} />
      {bs.map((b, i) => { const s = (b.at ?? i * 0.35) * frames, p = interpolate(f, [s, s + frames * 0.22], [0, 1], { ...clamp, easing: back }); const x = cx + (i - (bs.length - 1) / 2) * (w + 40), h = Math.max(0, b.h * p); return (
        <g key={i} opacity={f >= s ? 1 : 0}><rect x={x - w / 2} y={base - h} width={w} height={h} rx={16} fill={b.c ?? GREEN} stroke={INK} strokeWidth={10} /><rect x={x - w / 2 + 16} y={base - h + 16} width={20} height={Math.max(0, h - 32)} rx={10} fill="#fff" opacity={0.35} /><T x={x} y={base - h - 26} size={Math.min(84, (w + 30) / (b.t.length * 0.46))} color="#fff" stroke={INK} sw={16}>{countText(b.t, Math.min(1, p))}</T><T x={x} y={base + 66} size={Math.min(40, (w + 30) / (b.l.length * 0.5))} color="#fff" stroke={INK} sw={12}>{b.l}</T></g>); })}
    </Stage>
  );
};

/** Dex breaks in with the fix: big shout + phone or paper with the steps */
const Tip: React.FC = () => {
  const v = useV();
  const right = !v.swap;
  return (
    <Stage v={{ bg: "burst", z0: 1.07, z1: 1.01, punch: [0.02], ...v,
      items: [{ p: "phone", x: right ? 770 : 310, y: 800, s: 1.02, r: right ? 5 : -5, in: right ? "right" : "left", title: v.title, rows: v.rows ?? [] }, ...(v.items ?? [])],
      chars: [{ w: "dex", x: right ? 290 : 790, y: GROUND + 30, s: 0.78, m: [[0, "angry"], [0.35, "happy"]], p: [[0, "up"], [0.3, right ? "right" : "left"]], look: [right ? 0.7 : -0.7, 0], in: right ? "left" : "right" }, { w: "slick", x: right ? 50 : 1030, y: GROUND + 130, s: 0.46, m: "shock", p: "cheeks", look: [right ? 1 : -1, 0], sweat: true }, ...(v.chars ?? [])],
      tx: [{ k: "bubble", t: v.shout ?? "HOLD UP!", x: right ? 290 : 790, y: 445, size: Math.min(84, 430 / ((v.shout ?? "HOLD UP!").length * 0.47)), c: RED, r: right ? -5 : 5, at: 0.03 }, ...(v.tx ?? [])] }} />
  );
};

const Cta: React.FC = () => {
  const v = useV(), f = useCurrentFrame(), { frames } = useScene();
  const q: string[] = (v.q ?? "").split("|"), sz = Math.min(76, 760 / (Math.max(...q.map((l) => l.length)) * 0.47));
  const gag = v.gag ?? "peek";
  const slick: V = gag === "peek" ? { w: "slick", x: 1130, to: [960], t: [0.3, 0.5], y: GROUND + 30, s: 0.55, m: "angry", look: [-1, 0], lean: -8, p: "hips" }
    : gag === "fall" ? { w: "slick", x: 850, s: 0.6, m: [[0, "smirk"], [0.5, "shock"]], p: [[0, "hips"], [0.5, "up"]], act: "fall", fall: 0.55 }
    : gag === "cry" ? { w: "slick", x: 860, s: 0.6, m: "worried", p: "cheeks", sweat: true, act: "shake" }
    : gag === "sneak" ? { w: "slick", x: 1300, to: [-260], t: [0.15, 0.95], lin: true, stride: true, y: GROUND + 60, s: 0.5, m: "smirk", p: "rub", look: [-0.8, 0], flip: false }
    : gag === "float" ? { w: "slick", x: 870, y: 1160, to: [900, 300], t: [0.35, 1], lin: true, s: 0.52, m: "shock", p: "up", act: "float" }
    : { w: "slick", x: 860, s: 0.6, m: "angry", p: "hips", act: "hop" };
  return (
    <Stage v={{ z0: 1.04, z1: 1, bg: "sunset", ...v, fx: [{ k: "rain", n: 7, sp: 0.6 }, ...(gag === "fall" ? [{ k: "hole", x: 850, at: 0.5 }] : []), ...(v.fx ?? [])],
      chars: [slick, { w: "dex", x: gag === "peek" ? 460 : 340, s: 0.8, m: "happy", p: [[0, "up"], [0.3, "right"], [0.6, "up"]], look: [0, 0.1], act: "sway" }],
      items: gag === "float" ? [{ p: "balloon", x: 880, y: 640, to: [910, -240], t: [0.35, 1], lin: true, s: 0.8, t0: "" }, ...(v.items ?? [])] : v.items }}>
      <g transform={`translate(540 ${430}) scale(${pop(f, 2)})`}><path d={`M-420 ${-50 - q.length * 36} H420 a36 36 0 0 1 36 36 V${q.length * 36 + 34} a36 36 0 0 1 -36 36 H-120 L-190 ${q.length * 36 + 136} L-190 ${q.length * 36 + 70} H-420 a36 36 0 0 1 -36 -36 V${-14 - q.length * 36} a36 36 0 0 1 36 -36 Z`} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />{q.map((l, i) => <T key={i} x={0} y={-q.length * 36 + 44 + i * 82} size={sz}>{l}</T>)}<T x={0} y={q.length * 36 + 46} size={34} color="#5B5670" font={INTER} weight={900}>TELL ME IN THE COMMENTS</T></g>
      <g transform={`translate(540 ${650 + (q.length - 1) * 20}) scale(${pop(f, frames * 0.5) * (1 + 0.03 * Math.sin(f / 4))})`}><rect x={-300} y={-60} width={600} height={120} rx={60} fill={RED} stroke={INK} strokeWidth={9} /><T x={0} y={0} size={56} color="#fff">FOLLOW FOR MORE</T><T x={0} y={40} size={30} color="#fff" font={INTER} weight={900}>{HANDLE}</T></g>
    </Stage>
  );
};

Object.assign(SCENES, { kit: Kit, board: Board, grid: People, bars: Bars, tip: Tip, kcta: Cta });
