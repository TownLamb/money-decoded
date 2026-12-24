import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  Arm, back, Big, Bill, Burst, Cam, Char, clamp, CoinBurst, ease, GOLD, GROUND, H, HANDLE, INK, MoneyRain, Phone, pop, ramp, rnd,
  SCENES, SFX, Sparkles, SpeedLines, T, useScene, W,
} from "./ToonPro";

/* Christmas scenes for ToonPro (011-gift-cards). Importing this file registers them. */

const RED = "#E0283E", GREEN = "#17A566", SNOW = "#F4F9FF", SNOWSH = "#BFD6F2";
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** arm pose keyframes with overshoot: [frame, pose][] */
const arm = (f: number, keys: [number, number, number][], len = 9): Arm => {
  let [, sh, el] = keys[0];
  keys.slice(1).forEach(([at, s2, e2]) => { const p = interpolate(f, [at, at + len], [0, 1], { ...clamp, easing: back }); sh = lerp(sh, s2, p); el = lerp(el, e2, p); });
  return { sh, el };
};
/** squash on landing at frame `at` */
const land = (f: number, at: number, amt = 0.16) => { const d = f - at; return d < 0 || d > 20 ? 0 : amt * Math.exp(-d / 5) * Math.cos(d * 0.75); };

/* ---------- pieces ---------- */
const Snowfall: React.FC<{ n?: number; op?: number; seed?: number }> = ({ n = 60, op = 0.9, seed = 0 }) => {
  const f = useCurrentFrame() + 300;
  return (
    <g opacity={op}>
      {Array.from({ length: n }).map((_, i) => {
        const k = i + seed, z = 0.4 + rnd(k) * 0.9;
        const y = (rnd(k + 50) * 2000 + f * (3 + z * 5)) % 2000 - 40;
        return <circle key={i} cx={(rnd(k + 9) * W + Math.sin(f / 22 + k) * 34 * z)} cy={y} r={3 + z * 6} fill="#fff" opacity={0.45 + z * 0.4} />;
      })}
    </g>
  );
};

const Lights: React.FC<{ y: number; sag?: number; n?: number }> = ({ y, sag = 60, n = 12 }) => {
  const f = useCurrentFrame();
  const cols = [RED, GOLD, "#2FC98A", "#4AA8FF"];
  const at = (i: number) => { const u = (i / n) * 3, q = u - Math.floor(u); return y + 4 * sag * q * (1 - q); };
  return (
    <g>
      {[0, 1, 2].map((k) => <path key={k} d={`M${k * 360} ${y} Q${k * 360 + 180} ${y + sag * 2} ${k * 360 + 360} ${y}`} stroke={INK} strokeWidth={8} fill="none" />)}
      {Array.from({ length: n }).map((_, i) => {
        const on = (Math.floor(f / 8) + i) % 3 !== 0, c = cols[i % 4], x = ((i + 0.5) / n) * W;
        return (
          <g key={i} transform={`translate(${x} ${at(i + 0.5) + 6})`}>
            {on && <circle cy={26} r={46} fill={c} opacity={0.28} />}
            <path d="M-15 12 Q-22 44 0 56 Q22 44 15 12 Z" fill={c} opacity={on ? 1 : 0.55} stroke={INK} strokeWidth={5} />
            <rect x={-12} y={-4} width={24} height={18} rx={4} fill="#3B3650" stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

const Card: React.FC<{ x: number; y: number; r?: number; s?: number; c?: string; label?: string }> = ({ x, y, r = 0, s = 1, c = RED, label = "$50" }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-92} y={-58} width={184} height={116} rx={14} fill={c} stroke={INK} strokeWidth={7} />
    <path d="M-88 -30 L-40 -54 L-10 -54 L-88 0 Z" fill="#fff" opacity={0.2} />
    <rect x={-60} y={-58} width={20} height={116} fill={GOLD} /><path d="M-50 -10 q-34 -30 -36 0 q2 22 36 0 q34 -30 36 0 q-2 22 -36 0" fill={GOLD} stroke={INK} strokeWidth={5} />
    <T x={34} y={-10} size={19} color="#fff" font="ProInter" weight={900}>GIFT CARD</T>
    <T x={34} y={40} size={50} color="#fff">{label}</T>
  </g>
);
const CARDC = [RED, GREEN, "#3D7BE0", "#8A46C9", "#F08A24"];

const Gift: React.FC<{ x: number; y: number; w: number; h: number; c: string; r?: string }> = ({ x, y, w, h, c, r = GOLD }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={c} stroke={INK} strokeWidth={7} />
    <rect x={w / 2 - w * 0.22} y={-h + 4} width={w * 0.2} height={h - 8} fill="#000" opacity={0.13} />
    <rect x={-w * 0.09} y={-h} width={w * 0.18} height={h} fill={r} />
    <rect x={-w / 2 - 7} y={-h - 8} width={w + 14} height={30} rx={6} fill={c} stroke={INK} strokeWidth={7} />
    <path d={`M0 ${-h - 8} q-54 -52 -58 -10 q8 24 58 10 q54 -52 58 -10 q-8 24 -58 10`} fill={r} stroke={INK} strokeWidth={6} />
  </g>
);

const Sack: React.FC<{ x: number; y: number; s?: number; fill?: number; children?: React.ReactNode }> = ({ x, y, s = 1, fill = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={220} ry={24} fill="rgba(10,0,30,0.25)" />
    {fill > 0 && [[-90, -400, -28], [-30, -450, -8], [40, -440, 14], [100, -395, 30], [0, -395, 4]].map(([a, b, r], i) => <Card key={i} x={a} y={b + (1 - fill) * 150} r={r} s={0.86} c={CARDC[i]} label={["$25", "$50", "$100", "$20", "$50"][i]} />)}
    <path d="M-120 -330 Q-230 -190 -200 -40 Q-190 6 0 6 Q190 6 200 -40 Q230 -190 120 -330 Q0 -300 -120 -330 Z" fill="#A8683A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M70 -318 Q170 -180 140 -4 Q196 -6 200 -40 Q230 -190 120 -330 Z" fill="#7F4A25" />
    <path d="M-150 -220 Q-170 -140 -156 -80" stroke="#fff" opacity={0.3} strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M-132 -350 Q0 -312 132 -350 L124 -306 Q0 -276 -124 -306 Z" fill="#C98A52" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <circle cy={-140} r={74} fill={GOLD} stroke={INK} strokeWidth={8} /><T x={0} y={-100} size={116}>$</T>
    {children}
  </g>
);

const Tree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const balls: [number, number][] = [[-20, -480], [40, -400], [-70, -340], [20, -290], [95, -250], [-115, -200], [-20, -170], [70, -130], [150, -110], [-150, -90]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-28} y={-60} width={56} height={62} fill="#7A4A25" stroke={INK} strokeWidth={8} />
      {[[-50, 210], [-170, 172], [-300, 132]].map(([b, w], i) => (
        <g key={i}>
          <path d={`M0 ${b - 250} L${w} ${b} Q${w * 0.5} ${b + 34} 0 ${b + 14} Q${-w * 0.5} ${b + 34} ${-w} ${b} Z`} fill="#138A54" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <path d={`M0 ${b - 235} L${w - 14} ${b - 2} Q${w * 0.6} ${b + 20} ${w * 0.35} ${b + 14} Z`} fill="#0C6A40" />
        </g>
      ))}
      {balls.map(([a, b], i) => { const on = (Math.floor(f / 9) + i) % 3 !== 0; const c = [RED, GOLD, "#4AA8FF", "#FF8AD1"][i % 4]; return <g key={i}>{on && <circle cx={a} cy={b} r={34} fill={c} opacity={0.35} />}<circle cx={a} cy={b} r={16} fill={c} stroke={INK} strokeWidth={5} /></g>; })}
      <path d="M0 -620 L18 -574 L66 -572 L28 -542 L42 -494 L0 -522 L-42 -494 L-28 -542 L-66 -572 L-18 -574 Z" fill={GOLD} stroke={INK} strokeWidth={8} strokeLinejoin="round" transform={`rotate(${Math.sin(f / 9) * 6} 0 -555)`} />
    </g>
  );
};

const NightSky: React.FC<{ moon?: [number, number, number] }> = ({ moon = [820, 470, 150] }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1240" /><stop offset="0.45" stopColor="#23307F" /><stop offset="0.68" stopColor="#6A5BC0" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#night)" />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 70) * 1000} r={2 + rnd(i + 5) * 4} fill="#FFF6D0" opacity={0.3 + 0.6 * Math.abs(Math.sin(f / 14 + i))} />)}
      <circle cx={moon[0]} cy={moon[1]} r={moon[2] * 1.5} fill="#FFF3C4" opacity={0.12} /><circle cx={moon[0]} cy={moon[1]} r={moon[2] * 1.22} fill="#FFF3C4" opacity={0.16} />
      <circle cx={moon[0]} cy={moon[1]} r={moon[2]} fill="#FFF3C4" stroke={INK} strokeWidth={8} />
      {[[-0.4, -0.2, 0.2], [0.3, 0.35, 0.26], [0.35, -0.4, 0.12]].map(([a, b, c], i) => <circle key={i} cx={moon[0] + a * moon[2]} cy={moon[1] + b * moon[2]} r={c * moon[2]} fill="#EBD893" />)}
    </g>
  );
};

const House: React.FC<{ x: number; y: number; s?: number; c: string }> = ({ x, y, s = 1, c }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-170} width={240} height={180} fill={c} stroke={INK} strokeWidth={9} />
    <rect x={56} y={-320} width={44} height={110} fill="#8C4B3A" stroke={INK} strokeWidth={8} /><rect x={48} y={-332} width={60} height={24} rx={10} fill={SNOW} stroke={INK} strokeWidth={7} />
    <path d="M-160 -160 L0 -310 L160 -160 Q130 -128 100 -150 Q70 -122 40 -150 Q0 -120 -40 -150 Q-76 -122 -104 -150 Q-134 -130 -160 -160 Z" fill={SNOW} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-86} y={-112} width={64} height={64} fill="#FFD96B" stroke={INK} strokeWidth={7} /><path d="M-54 -112 v64 M-86 -80 h64" stroke={INK} strokeWidth={5} />
    <rect x={20} y={-104} width={62} height={114} fill={RED} stroke={INK} strokeWidth={7} /><circle cx={51} cy={-70} r={17} fill="none" stroke="#2FC98A" strokeWidth={10} />
  </g>
);

const SnowGround: React.FC<{ y?: number }> = ({ y = GROUND }) => (
  <g>
    <defs><linearGradient id="sng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9F3FF" /><stop offset="0.35" stopColor="#9DBCEB" /><stop offset="1" stopColor="#3D4FA3" /></linearGradient></defs>
    <path d={`M-60 ${y - 6} Q200 ${y - 50} 480 ${y - 14} Q800 ${y + 20} 1140 ${y - 30} L1140 ${H + 60} L-60 ${H + 60} Z`} fill="url(#sng)" stroke={INK} strokeWidth={9} />
    {[[120, 60, 200], [700, 90, 260], [340, 170, 220], [860, 230, 180]].map(([a, b, w], i) => <path key={i} d={`M${a} ${y + b} q${w / 2} -26 ${w} 0`} stroke="#fff" opacity={0.7} strokeWidth={9} fill="none" strokeLinecap="round" />)}
  </g>
);

const Living: React.FC<{ fire?: boolean }> = ({ fire = true }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs><linearGradient id="liv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5B1530" /><stop offset="1" stopColor="#B03A45" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#liv)" />
      {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={i * 120} width={56} height={GROUND} fill="#fff" opacity={0.05} />)}
      {/* fireplace */}
      <g transform={`translate(540 ${GROUND})`}>
        <rect x={-250} y={-1300} width={500} height={760} fill="#9A5138" stroke={INK} strokeWidth={9} />
        <rect x={-300} y={-560} width={600} height={562} fill="#A95B3E" stroke={INK} strokeWidth={10} />
        {Array.from({ length: 34 }).map((_, i) => { const row = i % 17, y0 = -1290 + row * 74, wide = y0 > -560; const a = (wide ? -290 : -240) + rnd(i) * (wide ? 480 : 380); return <rect key={i} x={a} y={y0} width={92} height={36} rx={6} fill="#C47750" opacity={0.55} />; })}
        <path d="M-190 0 L-190 -330 Q0 -480 190 -330 L190 0 Z" fill="#1D0D18" stroke={INK} strokeWidth={10} />
        {fire && [[-70, 1], [0, 1.4], [72, 0.95]].map(([a, k], i) => { const h = 150 * k + Math.sin(f / 2.4 + i * 2) * 20; return <g key={i}><path d={`M${a - 62} 0 Q${a - 66} ${-h * 0.5} ${a + Math.sin(f / 4 + i) * 14} ${-h} Q${a + 66} ${-h * 0.5} ${a + 62} 0 Z`} fill="#FF7A2E" /><path d={`M${a - 32} 0 Q${a - 34} ${-h * 0.3} ${a} ${-h * 0.58} Q${a + 34} ${-h * 0.3} ${a + 32} 0 Z`} fill="#FFD84A" /></g>; })}
        <rect x={-345} y={-600} width={690} height={58} rx={10} fill="#7A3D22" stroke={INK} strokeWidth={10} />
        <path d="M-345 -600 h690 v14 q-24 26 -46 0 q-30 34 -62 0 q-28 24 -52 0 q-34 36 -70 0 q-26 22 -52 0 q-34 34 -66 0 q-30 24 -56 0 q-30 34 -62 0 q-28 24 -52 0 q-34 34 -66 0 q-26 24 -52 0 q-28 24 -54 0 Z" fill="#138A54" stroke={INK} strokeWidth={6} />
      </g>
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#5A2C1E" />
      {[70, 170, 300, 460].map((d) => <line key={d} x1={0} y1={GROUND + d} x2={W} y2={GROUND + d} stroke="#3D1B12" strokeWidth={6} />)}
      <ellipse cx={540} cy={GROUND + 90} rx={520} ry={84} fill="#1C7A50" stroke={INK} strokeWidth={8} /><ellipse cx={540} cy={GROUND + 90} rx={440} ry={60} fill="none" stroke={GOLD} strokeWidth={7} strokeDasharray="22 16" />
      <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={9} />
    </g>
  );
};

const Pig: React.FC<{ x: number; y: number; s?: number; lead?: boolean; ph?: number }> = ({ x, y, s = 1, lead, ph = 0 }) => {
  const f = useCurrentFrame() + ph;
  const run = Math.sin(f / 2.2);
  return (
    <g transform={`translate(${x} ${y + Math.abs(run) * -14}) scale(${s}) rotate(${run * 3})`}>
      {[[-60, 1], [-26, -1], [34, 1], [66, -1]].map(([a, d], i) => <path key={i} d={`M${a} 50 l${d * run * 32} 62`} stroke={INK} strokeWidth={34} strokeLinecap="round" />)}
      {[[-60, 1], [-26, -1], [34, 1], [66, -1]].map(([a, d], i) => <path key={i} d={`M${a} 50 l${d * run * 32} 62`} stroke="#EE86A6" strokeWidth={20} strokeLinecap="round" />)}
      <path d="M-118 -10 q-40 -6 -28 -34 q18 -8 14 18" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
      <ellipse rx={124} ry={88} fill="#FF9DB9" stroke={INK} strokeWidth={9} /><path d="M-90 40 Q0 92 96 40 Q40 92 -20 84 Z" fill="#E8789C" />
      <rect x={-46} y={-80} width={62} height={13} rx={6} fill={INK} /><ellipse cx={-40} cy={-38} rx={26} ry={11} fill="#fff" opacity={0.5} />
      <path d="M58 -74 L58 -122 L98 -88 Z" fill="#FF9DB9" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M46 -88 q-8 -50 -44 -64 M34 -116 q22 -26 10 -44 M84 -92 q24 -40 58 -46 M106 -116 q-4 -30 18 -42" stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M46 -88 q-8 -50 -44 -64 M34 -116 q22 -26 10 -44 M84 -92 q24 -40 58 -46 M106 -116 q-4 -30 18 -42" stroke="#A8693A" strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle cx={76} cy={-24} r={10} fill={INK} />
      {lead && <circle cx={126} cy={8} r={54} fill={RED} opacity={0.3 + 0.2 * Math.sin(f / 4)} />}
      <ellipse cx={122} cy={8} rx={24} ry={30} fill={lead ? RED : "#EE86A6"} stroke={INK} strokeWidth={8} />
      <path d="M-20 -86 Q-4 0 -20 86" stroke={RED} strokeWidth={16} fill="none" /><circle cx={-12} cy={0} r={13} fill={GOLD} stroke={INK} strokeWidth={5} />
    </g>
  );
};

const Scarf: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#2FC98A" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-104 -10 Q0 40 104 -10 L104 26 Q0 78 -104 26 Z" fill={c} stroke={INK} strokeWidth={8} /><path d="M38 34 L58 130 L100 118 L78 24 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
);

/* ---------- scenes ---------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const b = Math.round(frames * 0.52);
  const grab = f >= b;
  return (
    <Cam z0={1.02} z1={1.12} cy={800} punch={[b]}>
      <NightSky moon={[540, 700, 330]} />
      <Snowfall n={50} />
      <House x={110} y={1220} s={0.8} c="#4E7BC9" /><House x={985} y={1215} s={0.72} c="#C9654E" />
      <SnowGround />
      <Lights y={300} sag={36} />
      <Sack x={745} y={GROUND + 40} s={0.92 + land(f, b, 0.1)} />
      <Char id="x1" who="slick" outfit="santa" x={330} y={GROUND + 40} s={0.68} mood={grab ? "evil" : "smirk"} look={[grab ? 0.8 : 0.1, grab ? 0 : -0.4]} tilt={grab ? 6 : -4} sq={land(f, b)}
        armL={arm(f, [[0, 40, -96], [b, 150, 14]])} armR={arm(f, [[0, 60, 70], [b - 4, 88, 14]])} lean={grab ? 5 : 0} />
      <Big x={540} y={600} size={236} text="$244" rot={-4 + Math.sin(f / 9) * 1.5} s={1 + 0.06 * Math.max(0, land(f, b, 1))} />
      <T x={540} y={680} size={50} color="#fff" stroke={INK} sw={14} ls={2}>IN FORGOTTEN GIFT CARDS</T>
      <Sparkles pts={[[170, 480], [925, 450], [900, 610], [200, 640]]} color={GOLD} />
      <CoinBurst x={760} y={880} at={b} n={18} />
      <Snowfall n={16} seed={200} />
    </Cam>
  );
};

const Gran: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const give = Math.round(frames * 0.3), card = Math.round(frames * 0.62);
  const drop = interpolate(f, [2, 11], [-900, 0], { ...clamp, easing: (t) => t * t });
  const g = ramp(f, give, give + 13), c = interpolate(f, [card, card + 13], [0, 1], { ...clamp, easing: ease });
  return (
    <Cam z0={1} z1={1.07} cy={860} punch={[11]}>
      <Living fire={false} />
      <Tree x={985} y={GROUND} s={0.95} />
      <Gift x={820} y={GROUND + 60} w={120} h={90} c="#3D7BE0" /><Gift x={1010} y={GROUND + 90} w={150} h={110} c={RED} />
      <Lights y={300} sag={34} />
      <g transform={`translate(0 ${drop})`}>
        <Char id="x2" who="slick" outfit="santa" x={540} y={GROUND + 20} s={0.68} mood={f > give + 10 && f < card ? "evil" : "smirk"} look={[f < card ? -0.8 : 0.8, 0]} sq={land(f, 11, 0.24)}
          armL={arm(f, [[0, 150, 10], [13, 60, 24], [give + 12, 40, 110]])} armR={arm(f, [[0, 150, 10], [13, 30, -60], [card - 4, 84, 10]])}
          holdL={(x, y) => g >= 1 ? <Bill x={x} y={y - 20} r={-14} s={1} /> : null} />
      </g>
      {f > 9 && f < 30 && Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={540 + (i - 4) * (16 + (f - 9) * 5)} cy={GROUND + 10 - rnd(i) * 40 - (f - 9) * 2} r={22 + rnd(i) * 22} fill="#4A3B4A" opacity={0.75 * (1 - (f - 9) / 21)} />)}
      <Char id="gr" who="dex" outfit="gran" x={195} y={GROUND + 50} s={0.66} mood="happy" look={[0.8, 0]} armL={{ sh: 16, el: 10 }} armR={arm(f, [[0, 30, 80], [give - 5, 84, 6], [give + 16, 20, 10]])}
        holdR={(x, y) => f < give ? <Bill x={x + 20} y={y - 16} r={-10} s={1} /> : null} />
      {f >= give && g < 1 && <Bill x={lerp(330, 445, g)} y={lerp(960, 900, g) - Math.sin(g * Math.PI) * 110} r={g * 360} s={1} />}
      {f >= give + 4 && <g opacity={1 - ramp(f, give + 24, give + 34)} transform={`translate(330 ${720 - ramp(f, give, give + 28) * 60}) scale(${pop(f, give + 4)})`}><T x={0} y={0} size={110} color="#7CF0A8" stroke={INK} sw={18}>$50</T></g>}
      <Char id="dx" who="dex" outfit="sweater" x={870} y={GROUND + 70} s={0.68} mood={f > card + 10 ? "neutral" : "happy"} lid={f > card + 10 ? 0.35 : 0} look={[-0.6, 0.5]} armL={arm(f, [[0, 20, 10], [card - 5, 80, 40]])} armR={{ sh: 20, el: 10 }} />
      {f >= card && <Card x={lerp(610, 750, c)} y={lerp(900, 850, c) - Math.sin(c * Math.PI) * 130} r={c * 360 - 8} s={lerp(0.4, 0.95, c)} />}
      {f > card + 10 && <Sparkles pts={[[660, 770], [850, 760], [760, 720]]} color={GOLD} />}
    </Cam>
  );
};

const Drawer: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const cut = Math.round(frames * 0.5);
  if (f < cut) {
    const open = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: back }), shut = interpolate(f, [cut - 9, cut - 5], [0, 1], clamp);
    const o = open * (1 - shut), fall = interpolate(f, [7, 18], [0, 1], { ...clamp, easing: (t) => t * t });
    return (
      <Cam z0={1.02} z1={1.12} cy={860} punch={[18, cut - 5]}>
        <rect width={W} height={H} fill="#2E6E78" />
        {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={i * 130} width={64} height={H} fill="#fff" opacity={0.05} />)}
        <rect x={-20} y={560} width={W + 40} height={70} fill="#F2E4C9" stroke={INK} strokeWidth={10} />
        <Gift x={170} y={560} w={150} h={110} c={RED} /><Gift x={900} y={560} w={180} h={90} c={GREEN} r={"#fff"} />
        <rect x={60} y={630} width={960} height={1400} fill="#3E8C97" stroke={INK} strokeWidth={10} />
        <rect x={110} y={690} width={860} height={330} rx={10} fill="#14222B" stroke={INK} strokeWidth={9} />
        <g transform={`translate(0 ${o * 150})`}>
          <path d={`M130 ${720 - o * 40} L950 ${720 - o * 40} L970 ${800 + o * 60} L110 ${800 + o * 60} Z`} fill="#4B3527" stroke={INK} strokeWidth={8} />
          {o > 0.3 && <g>
            <rect x={190} y={740} width={150} height={110} fill="#F7F0D8" stroke={INK} strokeWidth={6} transform="rotate(-9 260 790)" /><T x={262} y={800} size={36} color={RED}>TAKEOUT</T>
            {[0, 1].map((k) => <g key={k} transform={`translate(${770 + k * 74} 800) rotate(${k ? 24 : -14})`}><rect x={-24} y={-50} width={48} height={100} rx={8} fill="#333" stroke={INK} strokeWidth={6} /><rect x={-24} y={-50} width={48} height={32} rx={8} fill="#E8913A" stroke={INK} strokeWidth={6} /></g>)}
            <circle cx={650} cy={810} r={50} fill="#C9D3E0" stroke={INK} strokeWidth={7} /><circle cx={650} cy={810} r={24} fill="#4B3527" stroke={INK} strokeWidth={7} />
            <Card x={430} y={810} r={14} s={0.8} c={CARDC[2]} label="$25" /><Card x={540} y={790} r={-18} s={0.8} c={CARDC[3]} label="$100" />
          </g>}
          {fall > 0 && <Card x={500} y={lerp(300, 800, fall)} r={fall * 380} s={1.35} />}
          <rect x={90} y={790 + o * 60} width={900} height={250} rx={14} fill="#54A9B5" stroke={INK} strokeWidth={11} /><rect x={124} y={822 + o * 60} width={832} height={186} rx={8} fill="none" stroke="#2E6E78" strokeWidth={8} />
          <rect x={440} y={886 + o * 60} width={200} height={42} rx={21} fill={GOLD} stroke={INK} strokeWidth={9} />
        </g>
        <T x={540} y={470} size={104} color="#fff" stroke={INK} sw={20}>JUNK DRAWER</T>
      </Cam>
    );
  }
  const g = f - cut, fly = interpolate(g, [0, frames - cut], [-120, 230], clamp), bob = Math.sin(g / 6) * 18;
  return (
    <Cam z0={1} z1={1.05} cy={800}>
      <NightSky moon={[560, 740, 360]} />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((i * 380 - g * 16 + 2200) % 1500) - 200} cy={430 + i * 230} rx={150} ry={34} fill="#fff" opacity={0.18} />)}
      <g transform={`translate(${fly} ${bob}) rotate(-7 500 800)`}>
        <path d="M520 800 Q700 860 960 760" stroke={GOLD} strokeWidth={9} fill="none" />
        <Pig x={730} y={790} s={0.72} /><Pig x={940} y={770} s={0.72} lead ph={5} />
        <Sack x={190} y={900} s={0.6} fill={0} />
        {[0, 1, 2, 3, 4].map((i) => <Bill key={i} x={110 + i * 40} y={690 - (i % 2) * 34} r={-40 + i * 22} s={0.8} />)}
        <Char id="x3" who="slick" outfit="santa" x={400} y={960} s={0.6} mood="evil" look={[0.7, 0]} tilt={-6} armL={arm(g, [[0, 120, 20], [10, 160, -10]])} armR={{ sh: 74, el: 30 + Math.sin(g / 2) * 14 }} />
        <path d="M70 800 Q60 760 100 770 Q150 850 280 846 L500 846 Q560 840 556 770 Q600 760 600 810 Q596 960 500 966 L190 966 Q86 950 70 800 Z" fill={RED} stroke={INK} strokeWidth={11} strokeLinejoin="round" />
        <path d="M130 880 Q300 916 540 876" stroke={GOLD} strokeWidth={12} fill="none" /><T x={330} y={956} size={44} color={GOLD}>SLICK SAVINGS</T>
        <path d="M130 1024 L560 1024 Q660 1020 640 950" stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" /><path d="M130 1024 L560 1024 Q660 1020 640 950" stroke={GOLD} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M200 966 v56 M480 966 v56" stroke={INK} strokeWidth={14} />
        {Array.from({ length: 9 }).map((_, i) => { const t = ((g + i * 5) % 34) / 34; return <Bill key={i} x={90 - t * 520} y={760 + rnd(i) * 160 + t * 260} r={t * 400 + i * 50} s={0.62} flipX={Math.cos(g / 4 + i)} />; })}
      </g>
      <Snowfall n={40} />
      {Array.from({ length: 9 }).map((_, i) => <House key={i} x={((i * 190 - g * 7 + 1900) % 1700) - 200} y={1330 + (i % 2) * 30} s={0.62} c={["#4E7BC9", "#C9654E", "#58A06B"][i % 3]} />)}
      <SnowGround y={GROUND + 90} />
    </Cam>
  );
};

const Stocking: React.FC<{ x: number; y: number; on: number; c: string; i: number }> = ({ x, y, on, c, i }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${Math.sin(f / 10 + i) * 3}) scale(${1 + on * 0.12})`}>
      {on > 0 && <circle cy={90} r={110} fill={GOLD} opacity={0.3 * on} />}
      {on > 0 && <Card x={4} y={6 - on * 34} r={-8} s={0.56} c={CARDC[i % 5]} label="?" />}
      <path d="M-36 20 L-36 110 Q-40 150 0 156 L56 160 Q92 156 84 122 Q76 98 40 100 L36 20 Z" fill={on > 0.4 ? c : "#7B6272"} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M48 104 Q86 96 84 126 Q88 156 60 158 Q40 130 48 104 Z" fill="#fff" opacity={0.85} />
      <rect x={-48} y={-2} width={96} height={38} rx={16} fill="#fff" stroke={INK} strokeWidth={8} />
    </g>
  );
};
const Stockings: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const hot = [1, 3, 5, 9], b = Math.round(frames * 0.6);
  return (
    <Cam z0={1.05} z1={1} cy={800} punch={[b]}>
      <rect width={W} height={H} fill="#7A2238" />
      {Array.from({ length: 11 }).map((_, i) => Array.from({ length: 9 }).map((__, j) => <path key={`${i}${j}`} d="M0 -18 L13 0 L0 18 L-13 0 Z" transform={`translate(${i * 110 + (j % 2) * 55} ${j * 150 + 40})`} fill="#fff" opacity={0.07} />))}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#5A2C1E" /><line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={9} />
      <T x={540} y={432} size={80} color="#fff" stroke={INK} sw={16}>4 IN 10 AMERICANS</T>
      {[520, 750].map((y, r) => (
        <g key={y}>
          <rect x={60} y={y - 26} width={960} height={36} rx={8} fill="#7A3D22" stroke={INK} strokeWidth={9} />
          {Array.from({ length: 5 }).map((_, k) => { const i = r * 5 + k, h = hot.indexOf(i); return <Stocking key={k} i={i} x={150 + k * 190} y={y + 6} c={[RED, GREEN][i % 2]} on={h < 0 ? 0 : pop(f, frames * 0.1 + h * 6, 9)} />; })}
        </g>
      ))}
      <Char id="x4" who="slick" outfit="santa" x={215} y={GROUND + 70} s={0.56} mood={f > b ? "evil" : "smirk"} look={[0.5, -0.8]} sq={land(f, b)} armL={arm(f, [[0, 24, 10], [b, 40, -96]])} armR={arm(f, [[0, 120, 20], [b, 100, 20]])} />
      {f >= b - 4 && <g><Big x={690} y={1130} size={230} text="$244" rot={-3} s={interpolate(f, [b - 4, b + 3], [2.4, 1], clamp)} /><T x={690} y={1200} size={36} color="#fff" stroke={INK} sw={10} op={ramp(f, b + 6, b + 14)}>AVERAGE PER PERSON WHO HAS ONE</T></g>}
      <CoinBurst x={690} y={1040} at={b} n={18} />
      <T x={670} y={1288} size={24} color="#FFE3C9" font="ProInter" weight={700}>BANKRATE / YOUGOV SURVEY, 2024 (43% OF ADULTS)</T>
    </Cam>
  );
};

const Coffee: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const a = Math.round(frames * 0.12), z = Math.round(frames * 0.46);
  const n = interpolate(f, [a, z], [0, 222], { ...clamp, easing: ease }), fill = n / 222;
  const top = 1120 - fill * 340;
  return (
    <Cam z0={1} z1={1.08} cy={860} punch={[z]}>
      <defs><linearGradient id="caf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E3A33" /><stop offset="1" stopColor="#1E6B57" /></linearGradient><clipPath id="cup"><path d="M480 770 L920 770 L870 1190 Q700 1214 530 1190 Z" /></clipPath></defs>
      <rect width={W} height={H} fill="url(#caf)" />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${190 + i * 350} 300)`}><path d="M0 -100 V20" stroke={INK} strokeWidth={8} /><path d="M-60 70 Q-50 10 0 10 Q50 10 60 70 Z" fill={RED} stroke={INK} strokeWidth={8} /><path d="M-60 70 L-190 520 L190 520 L60 70 Z" fill="#FFE9A8" opacity={0.08} /></g>)}
      <rect x={0} y={GROUND - 40} width={W} height={H} fill="#7A4A2A" stroke={INK} strokeWidth={10} /><rect x={-10} y={GROUND - 40} width={W + 20} height={46} fill="#A86A3E" stroke={INK} strokeWidth={9} />
      <Lights y={330} sag={28} />
      {/* cup of cash */}
      <path d="M480 770 L920 770 L870 1190 Q700 1214 530 1190 Z" fill="#F7F1E4" />
      <g clipPath="url(#cup)">{Array.from({ length: 48 }).map((_, i) => { const y = 1180 - Math.floor(i / 5) * 40; return y > top ? <Bill key={i} x={500 + (i % 5) * 100 + rnd(i) * 30} y={y + Math.sin(f / 9 + i) * 3} r={(rnd(i + 3) - 0.5) * 60} s={0.86} /> : null; })}</g>
      <path d="M480 770 L920 770 L870 1190 Q700 1214 530 1190 Z" fill="none" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
      <path d="M498 920 L902 920 L886 1064 L514 1064 Z" fill={RED} stroke={INK} strokeWidth={9} /><T x={700} y={985} size={56} color="#fff">UNUSED</T><T x={700} y={1042} size={48} color={GOLD}>GIFT CARDS</T>
      <rect x={456} y={742} width={488} height={44} rx={18} fill="#fff" stroke={INK} strokeWidth={10} />
      {f < z + 8 && Array.from({ length: 7 }).map((_, i) => { const t = ((f + i * 6) % 24) / 24; return <Bill key={i} x={580 + (i % 4) * 80} y={lerp(560, 760, t)} r={i * 50 + f * 6} s={0.6} />; })}
      <Char id="x5" who="slick" outfit="santa" x={225} y={GROUND + 60} s={0.72} mood={f >= z ? "evil" : "smirk"} look={[0.8, -0.2]} sq={land(f, z)} tilt={f >= z ? -5 : 3}
        armL={arm(f, [[0, 44, -100], [z, 156, 6]])} armR={arm(f, [[0, 96, 20], [z, 84, 12]])} />
      <Big x={540} y={580} size={160} text={`$${Math.round(n)} MILLION`} s={f >= z ? 1 + 0.12 * Math.max(0, land(f, z, 1)) : 0.94} />
      <T x={540} y={655} size={44} color="#fff" stroke={INK} sw={12}>FROM CARDS IT EXPECTS NOBODY TO USE</T>
      <CoinBurst x={700} y={740} at={z} n={22} />
      <T x={670} y={1296} size={24} color="#FFE3C9" font="ProInter" weight={700}>STARBUCKS ANNUAL REPORT (10-K), FISCAL YEAR 2026</T>
    </Cam>
  );
};

const PhoneTip: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const s1 = Math.round(frames * 0.2), sh = Math.round(frames * 0.66);
  return (
    <Cam z0={1.08} z1={1.01} cy={860} punch={[2, sh]}>
      <Burst c1="#C81E38" c2="#E8505B" />
      <SpeedLines cx={540} cy={860} color="#7E0F24" />
      <g transform={`translate(${(1 - ramp(f, 0, 9)) * 800} 0)`}>
        <g transform={`translate(275 470) scale(${pop(f, 2, 10)}) rotate(-6)`}>
          <path d="M-220 -90 L220 -110 L200 80 L70 90 L30 160 L4 90 L-210 80 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><T x={0} y={34} size={118} color={RED} stroke={INK} sw={6}>HOLD UP!</T>
        </g>
        <Phone x={775} y={740} s={1.7} r={5}>
          <T x={0} y={-134} size={24} font="ProInter" weight={900}>MY WALLET</T>
          {[0, 1, 2].map((i) => { const t = interpolate(f, [s1 + i * 9, s1 + 12 + i * 9], [0, 1], { ...clamp, easing: back }); return f >= s1 + i * 9 ? <Card key={i} x={lerp(-330, 0, t)} y={lerp(180, -76 + i * 76, t)} r={lerp(-160, 0, t)} s={0.74} c={CARDC[i]} label={["$50", "$100", "$25"][i]} /> : null; })}
          <g opacity={ramp(f, s1 + 32, s1 + 38)}><rect x={-80} y={128} width={160} height={42} rx={21} fill={GREEN} stroke={INK} strokeWidth={4} /><T x={0} y={159} size={28} color="#fff">SPEND FIRST</T></g>
        </Phone>
        <Char id="d6" who="dex" outfit="sweater" x={330} y={GROUND + 50} s={0.86} mood={f < s1 ? "angry" : "happy"} look={[0.7, 0]} sq={land(f, 8)} tilt={f < s1 ? 0 : -4}
          armL={arm(f, [[0, 150, 0], [s1, 36, -80], [sh, 140, 20]])} armR={arm(f, [[0, 150, 0], [s1, 98, -10], [sh, 110, 20]])} />
        {f >= sh - 4 && <g transform={`translate(720 1130) rotate(-5) scale(${interpolate(f, [sh - 4, sh + 3], [2.2, 1], clamp)})`}>
          <rect x={-290} y={-88} width={580} height={176} rx={26} fill={GOLD} stroke={INK} strokeWidth={11} /><T x={0} y={8} size={104}>5+ YEARS</T><T x={0} y={62} size={36} font="ProInter" weight={900}>BEFORE MOST CAN EXPIRE</T>
        </g>}
      </g>
      <g transform={`translate(${ramp(f, 14, 26) * 90 - 90} 0)`}><Char id="x6" who="slick" outfit="santa" x={30} y={GROUND + 170} s={0.5} mood="shock" look={[1, -0.3]} sweat lean={10} /></g>
    </Cam>
  );
};

const Snowball: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const hit = Math.round(frames * 0.66), lean = f >= hit ? -14 * Math.exp(-(f - hit) / 10) - 4 : 0, t = interpolate(f, [hit - 9, hit], [0, 1], clamp), on = f >= hit;
  return (
    <Cam z0={1} z1={1.14} cy={760} punch={[hit]}>
      <NightSky moon={[850, 480, 120]} /><Snowfall />
      <House x={170} y={1190} s={0.95} c="#4E7BC9" /><Tree x={920} y={1210} s={0.8} /><SnowGround />
      <Char id="x7" who="slick" outfit="santa" x={540} y={GROUND + 200} s={1.2} mood={on ? "shock" : "angry"} look={on ? [0, 0] : [0.5, 0]} lean={lean} sq={land(f, hit, 0.12)} tilt={on ? -12 : 0}
        armL={arm(f, [[0, 44, -100], [hit, 120, 20]])} armR={arm(f, [[0, 120, 50], [12, 100, 80], [22, 124, 44], [hit, 140, 10]])} />
      {!on && t > 0 && <circle cx={lerp(1150, 545, t)} cy={lerp(1000, 800, t) - Math.sin(t * Math.PI) * 90} r={lerp(90, 74, t)} fill={SNOW} stroke={INK} strokeWidth={9} />}
      {on && <g transform={`rotate(${lean} 540 ${GROUND + 200})`}><g transform="translate(-20 218)">
        <path d="M455 575 Q440 510 500 520 Q520 455 575 500 Q640 470 640 540 Q700 570 650 620 Q664 690 596 676 Q560 730 520 680 Q450 690 462 630 Q410 610 455 575 Z" fill={SNOW} stroke={INK} strokeWidth={9} />
        <path d="M500 640 Q560 672 620 630" stroke={SNOWSH} strokeWidth={12} fill="none" strokeLinecap="round" />
        {Array.from({ length: 18 }).map((_, i) => { const d = f - hit, a = rnd(i) * 6.28, v = 14 + rnd(i + 4) * 22; return <circle key={i} cx={550 + Math.cos(a) * v * d} cy={600 + Math.sin(a) * v * d + d * d * 0.9} r={10 + rnd(i + 8) * 16} fill="#fff" stroke={INK} strokeWidth={5} opacity={Math.max(0, 1 - d / 26)} />; })}
      </g></g>}
      {on && <g transform={`translate(800 1040) rotate(8) scale(${pop(f, hit, 7)})`}><T x={0} y={0} size={160} color="#fff" stroke={INK} sw={26}>SPLAT!</T></g>}
    </Cam>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { frames, platform } = useScene();
  const hop = Math.abs(Math.sin(f / 7)) * 22;
  return (
    <Cam z0={1.05} z1={1} cy={860}>
      <NightSky moon={[160, 480, 90]} />
      <House x={80} y={1200} s={0.8} c="#C9654E" /><House x={1010} y={1190} s={0.8} c="#4E7BC9" />
      <SnowGround /><Tree x={540} y={GROUND} s={1.12} /><Snowfall />
      <Gift x={330} y={GROUND + 6} w={110} h={84} c="#3D7BE0" />
      <Lights y={296} sag={26} />
      {/* Slick, packed into a snowman */}
      <g transform={`translate(885 0) rotate(${Math.sin(f / 5) * 1.5} 0 ${GROUND + 40})`}>
        <Char id="x8" who="slick" outfit="santa" x={0} y={GROUND + 50} s={0.66} mood="angry" look={[-1, 0]} armL={{ sh: 4, el: 0 }} armR={{ sh: 4, el: 0 }} />
        <path d="M-90 1090 L-190 1030 M-160 1048 L-186 1066 M90 1090 L190 1020 M160 1040 L192 1056" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <circle cy={1190} r={128} fill={SNOW} stroke={INK} strokeWidth={9} /><circle cy={1056} r={88} fill={SNOW} stroke={INK} strokeWidth={9} />
        <path d="M40 1290 Q120 1230 104 1130 Q134 1240 40 1290 Z" fill={SNOWSH} />
        {[1040, 1080, 1160].map((y) => <circle key={y} cy={y} r={11} fill={INK} />)}
        <Scarf x={0} y={976} s={0.8} />
      </g>
      <Char id="gr2" who="dex" outfit="gran" x={165} y={GROUND + 60} s={0.6} mood="happy" look={[0.6, 0]} armL={{ sh: 20, el: 10 }} armR={arm(f, [[0, 30, 10], [16, 130, 20 + Math.sin(f / 3) * 14]])} />
      <Char id="d8" who="dex" outfit="sweater" x={500} y={GROUND + 80 - hop} s={0.78} mood="happy" look={[0, 0.2]} sq={hop < 5 ? 0.05 : 0} armL={{ sh: 134, el: 20 + Math.sin(f / 4) * 14 }} armR={{ sh: 134, el: 20 - Math.sin(f / 4) * 14 }}
        holdR={(x, y) => <Card x={x + 6} y={y - 50} r={10} s={0.7} />} />
      <g transform={`translate(540 415) scale(${pop(f, 3)})`}>
        <path d="M-370 -92 H370 a30 30 0 0 1 30 30 V60 a30 30 0 0 1 -30 30 H60 L-10 150 L-26 90 H-370 a30 30 0 0 1 -30 -30 V-62 a30 30 0 0 1 30 -30 Z" fill="#fff" stroke={INK} strokeWidth={9} />
        <T x={0} y={-6} size={64}>WHAT&apos;S IN YOUR DRAWER?</T><T x={0} y={54} size={36} color={RED} font="ProInter" weight={900}>TELL ME IN THE COMMENTS</T>
      </g>
      <g transform={`translate(540 625) scale(${pop(f, frames * 0.6)})`}>
        <rect x={-270} y={-58} width={540} height={116} rx={58} fill={RED} stroke={INK} strokeWidth={9} /><T x={0} y={0} size={56} color="#fff">{platform === "youtube" ? "SUBSCRIBE" : "FOLLOW"}</T><T x={0} y={38} size={28} color="#fff" font="ProInter" weight={900}>{HANDLE}</T>
      </g>
      <MoneyRain n={5} speed={0.5} from={Math.round(frames * 0.6)} area={[60, 1020]} />
      <Snowfall n={14} seed={300} />
    </Cam>
  );
};

Object.assign(SCENES, { xhook: Hook, xgran: Gran, xdrawer: Drawer, xstock: Stockings, xcoffee: Coffee, xphone: PhoneTip, xsnow: Snowball, xcta: Cta });
Object.assign(SFX, {
  xhook: [["jingle", 0, 0.45], ["coins", 0.52, 0.5], ["thud", 0.52, 0.5]],
  xgran: [["slide", 0, 0.25], ["thud", 0.08, 0.6], ["ching", 0.36, 0.35], ["pop", 0.62, 0.45]],
  xdrawer: [["pop", 0.17, 0.4], ["thud", 0.42, 0.7], ["jingle", 0.52, 0.6]],
  xstock: [["pop", 0.1, 0.35], ["pop", 0.14, 0.35], ["pop", 0.175, 0.35], ["pop", 0.21, 0.35], ["thud", 0.6, 0.6], ["coins", 0.6, 0.5]],
  xcoffee: [["coins", 0.14, 0.35], ["coins", 0.3, 0.35], ["ching", 0.46, 0.45], ["thud", 0.46, 0.5]],
  xphone: [["scratch", 0, 0.55], ["pop", 0.24, 0.4], ["pop", 0.3, 0.4], ["pop", 0.35, 0.4], ["thud", 0.66, 0.6]],
  xsnow: [["whoosh", 0.52, 0.4], ["splat", 0.66, 0.9]],
  xcta: [["jingle", 0, 0.5], ["pop", 0.6, 0.45]],
});
