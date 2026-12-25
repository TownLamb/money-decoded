import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

/*
 * ToonPro: character-narrated Money Decoded shorts.
 * Cast: SLICK (fedora, purple suit; the money trap, narrates in first person) and DEX (green hoodie; the viewer).
 * Lip sync comes from a per-frame mouth envelope made by tools/voiceover_cast.py.
 */

loadFont({ family: "ProAnton", url: staticFile("fonts/Anton.ttf") });
loadFont({ family: "ProInter", url: staticFile("fonts/Inter.ttf"), weight: "100 900" });

export const FPS = 30, W = 1080, H = 1920;
const PAD = 0.45, LEAD = 0.3, TAIL = 1.3;
export const HANDLE = "@moneydecoded305";
export const GROUND = 1240;
export const INK = "#16121F";
export const GOLD = "#FFC93C", GOLD2 = "#E89B1C", RED = "#EF3B4A", GREEN = "#1FBF75", MINT = "#8CFFC1", PURPLE = "#5B2C93", CREAM = "#FFF4DC";

type PlatformName = "tiktok" | "youtube";
export type Who = "slick" | "dex";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ProScene = { id: string; who?: Who; text: string; say?: string; visual: { type: string; [k: string]: any }; hold?: number };
export type ProEpisode = { id: string; title: string; scenes: ProScene[] };
export type ProProps = { platform: PlatformName; episode: ProEpisode; durations: Record<string, number>; mouth: Record<string, number[]> };

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const back = Easing.bezier(0.34, 1.8, 0.64, 1);
export const pop = (f: number, s: number, len = 12) => interpolate(f, [s, s + len], [0, 1], { ...clamp, easing: back });
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { ...clamp, easing: ease });
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Ctx = { frames: number; platform: PlatformName; voiceStart: number; mouth: number[]; who?: Who; visual?: { type: string; [k: string]: any } };
const SceneCtx = React.createContext<Ctx>({ frames: 90, platform: "tiktok", voiceStart: 0, mouth: [] });
export const useScene = () => React.useContext(SceneCtx);
const useTalk = (who: Who) => {
  const f = useCurrentFrame();
  const c = useScene();
  if (c.who !== who) return 0;
  return c.mouth[f - c.voiceStart] ?? 0;
};

/* ================= character rig ================= */
export type Mood = "neutral" | "worried" | "shock" | "happy" | "evil" | "smirk" | "angry";
export type Arm = { sh: number; el: number };
export type Hold = (x: number, y: number, ang: number) => React.ReactNode;
type CharProps = {
  id: string; who: Who; x: number; y?: number; s?: number; mood: Mood; look?: [number, number];
  armL?: Arm; armR?: Arm; flip?: boolean; lean?: number; bob?: number; sweat?: boolean;
  holdL?: Hold; holdR?: Hold; lid?: number;
  outfit?: "santa" | "sweater" | "gran"; sq?: number; tilt?: number; hat?: boolean; walk?: number; air?: number; loose?: boolean;
};
export const DEG = Math.PI / 180;
const limb = (side: -1 | 1, a: Arm, sx: number, sy: number, l1: number, l2: number) => {
  const a1 = a.sh * DEG, a2 = (a.sh + a.el) * DEG;
  const ex = sx + side * Math.sin(a1) * l1, ey = sy + Math.cos(a1) * l1;
  const hx = ex + side * Math.sin(a2) * l2, hy = ey + Math.cos(a2) * l2;
  return { ex, ey, hx, hy, ang: side * (a.sh + a.el) };
};

const Eyes: React.FC<{ mood: Mood; look: [number, number]; blink: boolean; skin: string; lid: number }> = ({ mood, look, blink, skin, lid }) => {
  const big = mood === "shock";
  const rx = big ? 27 : 21, ry = big ? 31 : 25;
  const lidY = mood === "evil" || mood === "smirk" ? 0.45 : mood === "angry" ? 0.35 : lid;
  return (
    <g>
      {[-42, 42].map((cx) => {
        if (blink || mood === "happy") return <path key={cx} d={`M${cx - 22} -10 Q${cx} ${mood === "happy" ? -36 : -4} ${cx + 22} -10`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
        const px = cx + look[0] * (rx - 11), py = -10 + look[1] * (ry - 12);
        const top = -10 - ry;
        return (
          <g key={cx}>
            <ellipse cx={cx} cy={-10} rx={rx} ry={ry} fill="#fff" stroke={INK} strokeWidth={6} />
            <circle cx={px} cy={py} r={big ? 8 : 11} fill={INK} />
            <circle cx={px + 4} cy={py - 5} r={big ? 2.5 : 4} fill="#fff" />
            {lidY > 0 && <path d={`M${cx - rx - 3} ${top - 4} L${cx + rx + 3} ${top - 4} L${cx + rx + 3} ${top + 2 * ry * lidY} Q${cx} ${top + 2 * ry * lidY + 6} ${cx - rx - 3} ${top + 2 * ry * lidY} Z`} fill={skin} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
          </g>
        );
      })}
    </g>
  );
};

const Brows: React.FC<{ mood: Mood; f: number; talk: number }> = ({ mood, f, talk }) => {
  const lift = talk * 6 + Math.sin(f / 9) * 1.5;
  const d: Record<Mood, string> = {
    neutral: "M-66 -56 Q-44 -64 -22 -58 M22 -58 Q44 -64 66 -56",
    worried: "M-64 -50 L-22 -66 M22 -66 L64 -50",
    shock: "M-66 -74 Q-44 -88 -20 -76 M20 -76 Q44 -88 66 -74",
    happy: "M-62 -60 Q-44 -70 -24 -62 M24 -62 Q44 -70 62 -60",
    evil: "M-68 -66 L-18 -42 M18 -42 L68 -66",
    smirk: "M-64 -54 L-22 -50 M22 -64 Q46 -80 68 -64",
    angry: "M-66 -64 L-20 -46 M20 -46 L66 -64",
  };
  return <path d={d[mood]} transform={`translate(0 ${-lift})`} stroke={INK} strokeWidth={11} strokeLinecap="round" fill="none" />;
};

const Mouth: React.FC<{ mood: Mood; talk: number; slick: boolean }> = ({ mood, talk, slick }) => {
  if (talk > 0.06) {
    const h = 10 + talk * 50;
    const w = mood === "evil" || mood === "happy" ? 50 : 36;
    return (
      <g transform="translate(0 46)">
        <path d={`M${-w} -6 Q0 ${-12} ${w} -6 Q${w * 0.8} ${h} 0 ${h + 4} Q${-w * 0.8} ${h} ${-w} -6 Z`} fill="#3A0F1E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M${-w + 8} -4 Q0 -10 ${w - 8} -4 L${w - 12} 6 Q0 2 ${-w + 12} 6 Z`} fill="#fff" />
        {slick && <rect x={8} y={-6} width={14} height={11} fill={GOLD} />}
        {h > 26 && <ellipse cx={0} cy={h - 6} rx={w * 0.45} ry={Math.min(10, h * 0.22)} fill="#E8576B" />}
      </g>
    );
  }
  const shapes: Record<Mood, React.ReactNode> = {
    neutral: <path d="M-26 40 Q0 56 26 40" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />,
    worried: <path d="M-30 50 Q-15 38 0 48 Q15 58 30 46" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />,
    shock: <ellipse cx={0} cy={54} rx={22} ry={30} fill="#3A0F1E" stroke={INK} strokeWidth={6} />,
    happy: <path d="M-44 32 Q0 34 44 32 Q38 82 0 82 Q-38 82 -44 32 Z" fill="#3A0F1E" stroke={INK} strokeWidth={6} />,
    angry: <path d="M-28 54 Q0 40 28 54" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />,
    evil: (
      <g>
        <path d="M-58 28 Q0 48 58 28 Q46 78 0 80 Q-46 78 -58 28 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-52 48 Q0 58 52 48" stroke={INK} strokeWidth={4} fill="none" />
        {[-32, -11, 11, 32].map((x) => <path key={x} d={`M${x} 36 L${x} 74`} stroke={INK} strokeWidth={3} />)}
        {slick && <path d="M11 38 L32 34 L32 50 L11 52 Z" fill={GOLD} />}
      </g>
    ),
    smirk: <path d="M-26 46 Q12 54 40 30" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />,
  };
  return <>{shapes[mood]}</>;
};

/** 3/4-view shoe. Origin is the ankle; the sole sits at y = 24; the toe points to +x. */
const Shoe: React.FC<{ kind: "dress" | "sneaker" | "boot" | "slipper" }> = ({ kind }) => {
  const up = "M-29 -30 L27 -30 Q31 -16 49 -9 Q79 0 80 17 L-35 17 Q-39 -8 -29 -30 Z";
  const sole = (h: number) => `M-38 ${17 - h / 2} L82 ${17 - h / 2} Q86 ${17 + h / 2} 74 ${17 + h / 2} L-30 ${17 + h / 2} Q-41 ${17 + h / 2} -38 ${17 - h / 2} Z`;
  const o = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (kind === "sneaker") return (
    <g><path d={up} fill="#fff" {...o} /><path d="M50 -8 Q80 1 80 17 L52 17 Q43 4 50 -8 Z" fill="#DDE6F2" stroke={INK} strokeWidth={5} /><path d="M-14 12 Q2 -10 22 -6" stroke={GREEN} strokeWidth={11} fill="none" strokeLinecap="round" /><path d="M20 -24 L36 -15 M12 -14 L30 -5" stroke={INK} strokeWidth={5} strokeLinecap="round" /><path d={sole(15)} fill="#C9D3E2" {...o} /></g>
  );
  if (kind === "boot") return <g><path d="M-31 -54 L29 -54 L29 -20 Q34 -10 52 -6 Q80 0 80 17 L-35 17 Z" fill="#2A2433" {...o} /><path d="M-20 -40 V4" stroke="#fff" strokeWidth={7} opacity={0.25} strokeLinecap="round" /><path d={sole(15)} fill="#4A4258" {...o} /></g>;
  if (kind === "slipper") return <g><path d={up} fill="#E58BC0" {...o} /><circle cx={42} cy={-10} r={13} fill="#fff" {...o} strokeWidth={5} /><path d={sole(12)} fill="#8E61BC" {...o} /></g>;
  return <g><path d={up} fill="#3A2A52" {...o} /><path d="M-29 -30 L27 -30 Q30 -20 40 -13 Q16 -2 -34 0 Q-35 -16 -29 -30 Z" fill="#F7F2FF" stroke={INK} strokeWidth={5} /><path d="M50 0 Q66 4 69 10" stroke="#fff" strokeWidth={6} opacity={0.75} strokeLinecap="round" fill="none" /><path d={sole(13)} fill={GOLD2} {...o} /></g>;
};

export const Char: React.FC<CharProps> = ({ id, who, x, y = GROUND, s = 1, mood, look = [0, 0], armL = { sh: 10, el: 6 }, armR = { sh: 10, el: 6 }, flip, lean = 0, bob = 1, sweat, holdL, holdR, lid = 0, outfit, sq = 0, tilt = 0, hat = true, walk = 0, air = 0, loose }) => {
  const f = useCurrentFrame();
  const talk = useTalk(who);
  const slick = who === "slick";
  const santa = outfit === "santa", gran = outfit === "gran", knit = outfit === "sweater";
  const skin = slick ? "#E2A97E" : "#F4C6A0";
  const skinSh = slick ? "#C98C62" : "#DFA982";
  const suit = santa ? "#D8283C" : gran ? "#B78AE0" : slick ? PURPLE : GREEN;
  const suitSh = santa ? "#A01530" : gran ? "#8E61BC" : slick ? "#40196F" : "#14945A";
  const pants = santa ? "#B51D34" : gran ? "#5D4B7E" : slick ? "#3B1866" : "#2D5BA8";
  const sway = Math.sin(f / 7) * 7 + talk * 9 * Math.sin(f / 3);
  const uid = id.replace(/[^a-z0-9]/gi, "");
  const legLen = slick ? 215 : 180;
  const hopUp = walk ? Math.abs(Math.sin(f * walk)) * 12 : 0; // body bounces, the planted foot does not
  const hip = -legLen, neck = hip - (slick ? 235 : 205), headY = neck - 118;
  const breathe = Math.sin(f / 11) * 4 * bob;
  const nod = talk * 7 * Math.sin(f / 2.3);
  const blink = (f + id.length * 13) % 101 > 96;
  const shY = neck + 26;
  const L = limb(-1, armL, -70, shY, slick ? 95 : 88, slick ? 88 : 82);
  const R = limb(1, armR, 70, shY, slick ? 95 : 88, slick ? 88 : 82);
  const torso = `M-80 ${neck} Q0 ${neck - 20} 80 ${neck} L96 ${hip + 10} Q0 ${hip + 30} -96 ${hip + 10} Z`;
  const armPath = (p: ReturnType<typeof limb>, sx: number) => `M${sx} ${shY} L${p.ex} ${p.ey} L${p.hx} ${p.hy}`;
  const hand = (p: ReturnType<typeof limb>, side: number) => (
    <g transform={`translate(${p.hx} ${p.hy}) rotate(${-p.ang})`}>
      {santa && <rect x={-32} y={-36} width={64} height={30} rx={15} fill="#fff" stroke={INK} strokeWidth={6} />}
      <path d="M-22 -6 Q-26 26 0 30 Q26 26 22 -6 Q0 -16 -22 -6 Z" fill={skin} stroke={INK} strokeWidth={6} />
      <path d={`M${side * 18} 0 Q${side * 34} 6 ${side * 28} 18`} fill={skin} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -s : s) * (1 + sq * 0.6)} ${s * (1 - sq)})`}>
      {air < 460 && <ellipse cx={0} cy={4} rx={150 * (1 - air / 900)} ry={22 * (1 - air / 900)} fill="rgba(10,0,30,0.30)" opacity={1 - air / 480} />}
      <g transform={`translate(0 ${-air / s})${loose ? ` rotate(${lean} 0 0)` : ""}`}>
        {/* legs: two-bone with knees, real shoes, feet planted on the ground */}
        {[-1, 1].map((sd) => {
          const ph = f * walk + (sd > 0 ? Math.PI : 0), w = walk ? 1 : 0;
          const ax = w ? Math.cos(ph) * 70 + sd * 8 : sd * 47, lift = w ? Math.max(0, Math.sin(ph)) * 58 : 0, ay = -44 - lift;
          const hx = sd * (w ? 24 : 36), hy = hip + 4 - hopUp, half = (legLen - 40) / 2 + (w ? 14 : 1);
          const dx = ax - hx, dy = ay - hy, dist = Math.min(Math.hypot(dx, dy), half * 2 - 0.5), bend = Math.sqrt(Math.max(0, half * half - (dist / 2) ** 2));
          const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy), dir = w ? 1 : sd;
          const kx = hx + (ux * dist) / 2 + uy * bend * dir, ky = hy + (uy * dist) / 2 - ux * bend * dir;
          const d = `M${hx} ${hy} Q${kx} ${ky} ${ax} ${ay + 6}`;
          return (
            <g key={sd}>
              <path d={d} stroke={INK} strokeWidth={62} strokeLinecap="butt" fill="none" />
              <path d={d} stroke={sd < 0 ? pants : pants} strokeWidth={45} strokeLinecap="butt" fill="none" />
              <path d={d} stroke="#000" strokeWidth={14} opacity={0.16} strokeLinecap="butt" fill="none" transform="translate(13 0)" />
              <g transform={`translate(${ax} ${ay + 26}) rotate(${w ? Math.max(-8, Math.sin(ph) * 30) : 0}) scale(${dir} 1)`}><Shoe kind={santa ? "boot" : gran ? "slipper" : slick ? "dress" : "sneaker"} /></g>
              <g transform={`translate(${ax} ${ay + 2}) rotate(${(Math.atan2(ax - kx, ay - ky) * -180) / Math.PI})`}><rect x={-33} y={-9} width={66} height={20} rx={8} fill={santa ? "#fff" : pants} stroke={INK} strokeWidth={7} /></g>
            </g>
          );
        })}
        <g transform={`translate(0 ${-breathe * 0.4 - hopUp})${loose ? "" : ` rotate(${lean} 0 ${hip})`}`}>
          {/* torso with shading */}
          <defs><clipPath id={`t${uid}`}><path d={torso} /></clipPath></defs>
          <path d={torso} fill={suit} />
          <g clipPath={`url(#t${uid})`}>
            <path d={`M30 ${neck - 30} Q60 ${(neck + hip) / 2} 40 ${hip + 40} L140 ${hip + 40} L140 ${neck - 30} Z`} fill={suitSh} />
            <path d={`M-62 ${neck + 10} Q-70 ${(neck + hip) / 2} -60 ${hip}`} stroke="rgba(255,255,255,0.25)" strokeWidth={10} fill="none" strokeLinecap="round" />
            {slick && [-56, -28, 28, 56].map((px) => <path key={px} d={`M${px} ${neck} L${px * 1.15} ${hip + 20}`} stroke="rgba(255,255,255,0.16)" strokeWidth={4} />)}
          </g>
          <path d={torso} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          {slick ? (
            <g>
              <path d={`M-36 ${neck - 8} L0 ${neck + 100} L36 ${neck - 8} Z`} fill="#F7F2FF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <path d={`M-10 ${neck + 4} L0 ${neck + 18} L10 ${neck + 4} L6 ${neck + 80} L0 ${neck + 92} L-6 ${neck + 80} Z`} fill={INK} />
              <path d={`M-36 ${neck - 8} L-64 ${neck + 130} L-20 ${neck + 70} M36 ${neck - 8} L64 ${neck + 130} L20 ${neck + 70}`} stroke={INK} strokeWidth={6} fill="none" strokeLinejoin="round" />
              <path d={`M-30 ${neck + 34} Q0 ${neck + 76} 30 ${neck + 34}`} stroke={GOLD} strokeWidth={7} fill="none" />
              <circle cx={0} cy={neck + 72} r={11} fill={GOLD} stroke={INK} strokeWidth={4} />
              <path d={`M40 ${neck + 60} L70 ${neck + 54} L66 ${neck + 76} Z`} fill={GOLD} stroke={INK} strokeWidth={4} />
            </g>
          ) : gran ? (
            <g>
              <path d={`M-34 ${neck - 8} Q0 ${neck + 60} 34 ${neck - 8} L20 ${hip + 18} L-20 ${hip + 18} Z`} fill="#FFF4DC" stroke={INK} strokeWidth={6} />
              {[-30, -18, -6, 6, 18, 30].map((px) => <circle key={px} cx={px} cy={neck + 34 - (px * px) / 45} r={8} fill="#fff" stroke={INK} strokeWidth={4} />)}
              {[90, 130, 170].map((d) => <circle key={d} cx={34} cy={neck + d} r={7} fill={GOLD} stroke={INK} strokeWidth={4} />)}
            </g>
          ) : (
            <g>
              <path d={`M-70 ${neck - 6} Q0 ${neck + 40} 70 ${neck - 6} Q0 ${neck + 10} -70 ${neck - 6} Z`} fill={suitSh} stroke={INK} strokeWidth={6} />
              <path d={`M-20 ${neck + 10} L-24 ${neck + 58} M20 ${neck + 10} L24 ${neck + 58}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
              <circle cx={-24} cy={neck + 62} r={5} fill="#fff" /><circle cx={24} cy={neck + 62} r={5} fill="#fff" />
              <circle cx={0} cy={neck + 104} r={30} fill="#fff" stroke={INK} strokeWidth={6} />
              <text x={0} y={neck + 120} textAnchor="middle" fontFamily="ProAnton" fontSize={42} fill={GREEN}>$</text>
              <path d={`M-56 ${hip - 6} Q0 ${hip - 60} 56 ${hip - 6}`} stroke={INK} strokeWidth={6} fill="none" />
            </g>
          )}
          {santa && (
            <g>
              <path d={`M-93 ${hip - 74} Q0 ${hip - 56} 93 ${hip - 74} L94 ${hip - 42} Q0 ${hip - 24} -94 ${hip - 42} Z`} fill={INK} />
              <rect x={-26} y={hip - 80} width={52} height={50} rx={9} fill={GOLD} stroke={INK} strokeWidth={6} />
              <rect x={-11} y={hip - 65} width={22} height={20} fill={INK} />
              <path d={`M-102 ${hip - 6} Q0 ${hip + 18} 102 ${hip - 6} Q116 ${hip + 12} 100 ${hip + 30} Q0 ${hip + 54} -100 ${hip + 30} Q-116 ${hip + 12} -102 ${hip - 6} Z`} fill="#fff" stroke={INK} strokeWidth={7} />
            </g>
          )}
          {knit && (
            <g>
              {[neck + 58, hip - 22].map((yy, k) => <path key={k} d={`M-78 ${yy} ${Array.from({ length: 12 }).map((_, i) => `L${-65 + i * 13} ${yy + (i % 2 ? 7 : -9)}`).join(" ")}`} stroke={k ? "#FF5A67" : "#fff"} strokeWidth={8} fill="none" strokeLinejoin="round" />)}
              {[-52, 52].map((xx) => <path key={xx} d={`M${xx} ${neck + 86} v34 M${xx - 15} ${neck + 95} l30 17 M${xx + 15} ${neck + 95} l-30 17`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />)}
            </g>
          )}
          {/* head */}
          <g transform={`translate(0 ${headY + nod}) rotate(${tilt + talk * 3 * Math.sin(f / 4)})`}>
            <circle cx={-122} cy={8} r={24} fill={skin} stroke={INK} strokeWidth={7} />
            <circle cx={122} cy={8} r={24} fill={skin} stroke={INK} strokeWidth={7} />
            <defs><radialGradient id={`h${uid}`} cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.55" stopColor={skin} stopOpacity={0} /><stop offset="1" stopColor={skinSh} stopOpacity={0.9} /></radialGradient></defs>
            <circle r={126} fill={skin} />
            <circle r={126} fill={`url(#h${uid})`} />
            <circle r={126} fill="none" stroke={INK} strokeWidth={9} />
            <ellipse cx={-70} cy={34} rx={20} ry={12} fill="#FF8A8A" opacity={0.45} />
            <ellipse cx={70} cy={34} rx={20} ry={12} fill="#FF8A8A" opacity={0.45} />
            {slick ? (
              <g>
                <path d="M-124 -24 Q-118 -110 0 -112 Q118 -110 124 -24 Q96 -80 0 -82 Q-96 -80 -124 -24 Z" fill={INK} />
                {santa ? (hat && (
                  <g>
                    <path d={`M-112 -84 Q-104 -214 -6 -222 Q92 -226 ${150 + sway} ${-128 + sway} Q${140 + sway} ${-108 + sway} ${122 + sway} ${-112 + sway} Q104 -160 72 -150 Q100 -120 112 -84 Z`} fill="#D8283C" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                    <path d={`M20 -190 Q88 -188 ${132 + sway} ${-122 + sway}`} stroke="#A01530" strokeWidth={9} fill="none" strokeLinecap="round" />
                    <path d="M-80 -152 Q-62 -196 -24 -200" stroke="#fff" strokeWidth={8} opacity={0.45} strokeLinecap="round" fill="none" />
                    <circle cx={140 + sway} cy={-100 + sway * 1.3} r={28} fill="#fff" stroke={INK} strokeWidth={7} />
                    <path d="M-106 -112 Q0 -142 106 -112 L108 -132 Q0 -164 -108 -132 Z" fill={GOLD} stroke={INK} strokeWidth={6} />
                    <path d="M-124 -66 Q-150 -84 -126 -106 Q-60 -132 0 -132 Q60 -132 126 -106 Q150 -84 124 -66 Q60 -94 0 -94 Q-60 -94 -124 -66 Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                  </g>
                )) : <g>
                {/* fedora */}
                <path d="M-170 -88 Q0 -128 170 -88 Q150 -70 0 -84 Q-150 -70 -170 -88 Z" fill="#2A1147" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-102 -92 Q-110 -206 0 -200 Q110 -206 102 -92 Q0 -110 -102 -92 Z" fill="#3A1A63" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-30 -196 Q0 -170 30 -196" stroke={INK} strokeWidth={6} fill="none" />
                <path d="M-104 -96 Q0 -122 104 -96 L102 -122 Q0 -146 -102 -122 Z" fill={GOLD} stroke={INK} strokeWidth={6} />
                <path d="M-70 -170 Q-50 -190 -20 -186" stroke="#fff" strokeWidth={7} opacity={0.35} strokeLinecap="round" fill="none" />
                </g>}
              </g>
            ) : gran ? (
              <g>
                <circle cx={0} cy={-150} r={50} fill="#EDEBF5" stroke={INK} strokeWidth={7} />
                <path d="M-128 6 Q-150 -130 0 -136 Q150 -130 128 6 Q112 -64 40 -84 Q-20 -60 -84 -62 Q-116 -40 -128 6 Z" fill="#EDEBF5" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <path d="M-20 -166 Q0 -184 24 -166 M-70 -100 Q-30 -122 10 -112" stroke="#BDB7D0" strokeWidth={6} fill="none" strokeLinecap="round" />
              </g>
            ) : (
              <path d="M-98 -76 Q-92 -150 -30 -134 Q-10 -178 34 -142 Q70 -170 92 -120 Q118 -96 100 -66 Q76 -100 36 -92 Q0 -112 -40 -98 Q-70 -102 -98 -76 Z" fill="#3B2416" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            )}
            {knit && (
              <g>
                {[-1, 1].map((d) => <path key={d} d={`M${d * 44} -122 Q${d * 62} -180 ${d * 96} -214 M${d * 62} -166 Q${d * 38} -190 ${d * 42} -216 M${d * 76} -190 Q${d * 104} -178 ${d * 120} -186`} transform={`rotate(${sway * 0.5} ${d * 44} -122)`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" />)}
                {[-1, 1].map((d) => <path key={d} d={`M${d * 44} -122 Q${d * 62} -180 ${d * 96} -214 M${d * 62} -166 Q${d * 38} -190 ${d * 42} -216 M${d * 76} -190 Q${d * 104} -178 ${d * 120} -186`} transform={`rotate(${sway * 0.5} ${d * 44} -122)`} stroke="#A8693A" strokeWidth={12} fill="none" strokeLinecap="round" />)}
                <path d="M-108 -66 Q0 -160 108 -66" stroke={INK} strokeWidth={20} fill="none" /><path d="M-108 -66 Q0 -160 108 -66" stroke="#EF3B4A" strokeWidth={9} fill="none" />
              </g>
            )}
            <Eyes mood={mood} look={look} blink={blink} skin={skin} lid={lid} />
            {gran && [-42, 42].map((c) => <circle key={c} cx={c} cy={-10} r={37} fill="rgba(255,255,255,0.18)" stroke="#7A4A9C" strokeWidth={7} />)}
            <Brows mood={mood} f={f} talk={talk} />
            <path d="M-6 6 Q8 22 -4 28" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            {slick && <path d="M-40 30 Q-20 20 0 28 Q20 20 40 30" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />}
            <Mouth mood={mood} talk={talk} slick={slick} />
            {sweat && [0, 1].map((k) => { const t = ((f + k * 15) % 30) / 30; return <path key={k} d="M0 0 q16 26 0 38 q-16 -12 0 -38 Z" transform={`translate(${108 - k * 210} ${-60 + t * 50})`} fill="#7CC6FF" stroke={INK} strokeWidth={4} opacity={1 - t} />; })}
          </g>
          {/* both arms, whole (sleeve + hand), always in front of the body: never split one arm across layers */}
          {([[L, -70, -1, holdL], [R, 70, 1, holdR]] as const).map(([p, sx, sd, h]) => (
            <g key={sd}>
              <path d={armPath(p, sx)} stroke={INK} strokeWidth={52} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d={armPath(p, sx)} stroke={suit} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              {hand(p, sd)}
              {h?.(p.hx, p.hy, p.ang)}
            </g>
          ))}
        </g>
      </g>
    </g>
  );
};

/* ================= props & fx ================= */
export const T: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; color?: string; anchor?: "start" | "middle" | "end"; stroke?: string; sw?: number; font?: string; weight?: number; op?: number; ls?: number }> = ({ x, y, size, children, color = INK, anchor = "middle", stroke, sw = 0, font = "ProAnton", weight, op = 1, ls }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={weight} fontSize={size} fill={color} stroke={stroke} strokeWidth={sw} paintOrder="stroke" strokeLinejoin="round" opacity={op} letterSpacing={ls}>{children}</text>
);

/** extruded 3D headline number */
export const Big: React.FC<{ x: number; y: number; size: number; text: string; fill?: string; depth?: number; side?: string; rot?: number; s?: number }> = ({ x, y, size, text, fill = "url(#gold)", depth = 16, side = "#7A3E00", rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {Array.from({ length: depth }).map((_, i) => <T key={i} x={0} y={i * 1.6} size={size} color={side} stroke={INK} sw={i === depth - 1 ? 16 : 0}>{text}</T>)}
    <T x={0} y={0} size={size} color={fill} stroke={INK} sw={8}>{text}</T>
    <T x={0} y={0} size={size} color="url(#shine)">{text}</T>
  </g>
);

export const Bill: React.FC<{ x: number; y: number; r?: number; s?: number; flipX?: number }> = ({ x, y, r = 0, s = 1, flipX = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * flipX} ${s})`}>
    <rect x={-66} y={-32} width={132} height={64} rx={6} fill="#86D99A" stroke={INK} strokeWidth={5} />
    <rect x={-56} y={-22} width={112} height={44} rx={4} fill="none" stroke="#3E9C5A" strokeWidth={3} />
    <circle r={17} fill="#3E9C5A" />
    <T x={0} y={11} size={30} color="#E8FFE9">$</T>
  </g>
);

export const MoneyRain: React.FC<{ n?: number; from?: number; speed?: number; area?: [number, number] }> = ({ n = 22, from = 0, speed = 1, area = [0, W] }) => {
  const f = useCurrentFrame() - from;
  if (f < 0) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x0 = area[0] + rnd(i) * (area[1] - area[0]);
        const v = (6 + rnd(i + 9) * 6) * speed;
        const y = -120 + ((f * v + rnd(i + 3) * 1400) % 1500);
        const sway = Math.sin(f / 8 + i) * 40;
        return <Bill key={i} x={x0 + sway} y={y + 300} r={f * (2 + rnd(i) * 4) + i * 40} s={0.55 + rnd(i + 5) * 0.4} flipX={Math.cos(f / 6 + i)} />;
      })}
    </g>
  );
};

export const CoinBurst: React.FC<{ x: number; y: number; at: number; n?: number }> = ({ x, y, at, n = 14 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 45) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = -Math.PI / 2 + (rnd(i) - 0.5) * 2.4, sp = 18 + rnd(i + 4) * 16;
        const cx = x + Math.cos(a) * sp * f, cy = y + Math.sin(a) * sp * f + 0.9 * f * f;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${Math.abs(Math.cos(f / 3 + i))} 1)`} opacity={1 - f / 45}>
            <circle r={22} fill={GOLD} stroke={INK} strokeWidth={5} />
            <circle r={13} fill="none" stroke={GOLD2} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

export const Sparkles: React.FC<{ pts: [number, number][]; color?: string }> = ({ pts, color = "#fff" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {pts.map(([x, y], i) => {
        const t = (Math.sin(f / 5 + i * 1.7) + 1) / 2;
        return <path key={i} d="M0 -24 Q4 -4 24 0 Q4 4 0 24 Q-4 4 -24 0 Q-4 -4 0 -24 Z" transform={`translate(${x} ${y}) scale(${0.3 + t * 0.9}) rotate(${f * 3})`} fill={color} opacity={0.4 + t * 0.6} />;
      })}
    </g>
  );
};

export const SpeedLines: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = INK }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={0.5}>
      {Array.from({ length: 40 }).map((_, i) => {
        const a = (i / 40) * Math.PI * 2 + rnd(i) * 0.1, r0 = 380 + rnd(i + f) * 220;
        return <path key={i} d={`M${cx + Math.cos(a) * r0} ${cy + Math.sin(a) * r0} L${cx + Math.cos(a) * 1500} ${cy + Math.sin(a) * 1500}`} stroke={color} strokeWidth={4 + rnd(i) * 10} />;
      })}
    </g>
  );
};

export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF1A8" /><stop offset="0.45" stopColor={GOLD} /><stop offset="1" stopColor={GOLD2} /></linearGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0.35" stopColor="#fff" stopOpacity={0} /><stop offset="0.45" stopColor="#fff" stopOpacity={0.55} /><stop offset="0.55" stopColor="#fff" stopOpacity={0} /></linearGradient>
    <linearGradient id="redg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF8A8A" /><stop offset="0.5" stopColor={RED} /><stop offset="1" stopColor="#A9142A" /></linearGradient>
    <linearGradient id="greeng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B6FFD6" /><stop offset="0.5" stopColor={GREEN} /><stop offset="1" stopColor="#0E7A48" /></linearGradient>
    <radialGradient id="vig" cx="50%" cy="45%" r="70%"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#0A0018" stopOpacity={0.55} /></radialGradient>
    <radialGradient id="spot" cx="50%" cy="0%" r="100%"><stop offset="0" stopColor="#FFF3C4" stopOpacity={0.55} /><stop offset="1" stopColor="#FFF3C4" stopOpacity={0} /></radialGradient>
  </defs>
);

/* ================= environments ================= */
export const Lobby: React.FC<{ tint?: string; vaultSpin?: number; sign?: boolean }> = ({ tint = "#2B1250", vaultSpin = 0, sign = true }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12062A" /><stop offset="1" stopColor={tint} /></linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A2A7A" /><stop offset="1" stopColor="#1B0B33" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#wall)" />
      {/* vault door */}
      <g transform="translate(540 820)">
        <circle r={330} fill="#2E1A4A" stroke={INK} strokeWidth={10} />
        <circle r={300} fill="#5D4A7E" stroke={INK} strokeWidth={8} />
        <circle r={300} fill="none" stroke={GOLD} strokeWidth={10} opacity={0.8} />
        {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 8) * 270} cy={Math.sin((i * Math.PI) / 8) * 270} r={12} fill="#8D7BAE" stroke={INK} strokeWidth={4} />)}
        <g transform={`rotate(${vaultSpin + f * 0.4})`}>
          {[0, 60, 120].map((a) => <rect key={a} x={-150} y={-14} width={300} height={28} rx={14} fill="#B8A8D6" stroke={INK} strokeWidth={6} transform={`rotate(${a})`} />)}
          <circle r={54} fill={GOLD} stroke={INK} strokeWidth={7} />
          <T x={0} y={16} size={50} color={INK}>$</T>
        </g>
      </g>
      {/* columns */}
      {[90, 990].map((cx) => (
        <g key={cx}>
          <rect x={cx - 70} y={330} width={140} height={GROUND - 330} fill="#E8DDF7" stroke={INK} strokeWidth={8} />
          {[-40, 0, 40].map((d) => <line key={d} x1={cx + d} y1={360} x2={cx + d} y2={GROUND - 30} stroke="#BBA9D6" strokeWidth={8} />)}
          <rect x={cx - 92} y={310} width={184} height={40} fill="#F6F0FF" stroke={INK} strokeWidth={8} />
          <rect x={cx - 92} y={GROUND - 40} width={184} height={40} fill="#F6F0FF" stroke={INK} strokeWidth={8} />
          <path d={`M${cx + 20} 350 L${cx + 70} 350 L${cx + 70} ${GROUND - 40} L${cx + 20} ${GROUND - 40} Z`} fill="#000" opacity={0.12} />
        </g>
      ))}
      {/* floor */}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#floor)" />
      {Array.from({ length: 13 }).map((_, i) => <line key={i} x1={540 + (i - 6) * 90} y1={GROUND} x2={540 + (i - 6) * 300} y2={H} stroke="#7B5BAE" strokeWidth={3} opacity={0.6} />)}
      {[30, 90, 180, 320].map((d) => <line key={d} x1={0} y1={GROUND + d} x2={W} y2={GROUND + d} stroke="#7B5BAE" strokeWidth={3} opacity={0.5} />)}
      <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={8} />
      {/* sign */}
      {sign && <g transform="translate(540 370)">
        <rect x={-300} y={-40} width={600} height={80} rx={12} fill="#1A0B30" stroke={GOLD} strokeWidth={6} />
        <T x={0} y={18} size={46} color={GOLD} ls={6}>SLICK SAVINGS &amp; LOAN</T>
      </g>}
    </g>
  );
};

export const Spotlight: React.FC<{ x: number; w?: number; op?: number }> = ({ x, w = 340, op = 1 }) => (
  <g opacity={op}>
    <path d={`M${x - 60} 300 L${x + 60} 300 L${x + w} ${GROUND + 40} L${x - w} ${GROUND + 40} Z`} fill="url(#spot)" />
    <ellipse cx={x} cy={GROUND + 10} rx={w} ry={46} fill="#FFF3C4" opacity={0.22} />
  </g>
);

export const Shop: React.FC<{ menu?: boolean }> = ({ menu = true }) => (
  <g>
    <defs><linearGradient id="shopw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF9F43" /><stop offset="1" stopColor="#FF6B3D" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#shopw)" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 96} y={0} width={48} height={H} fill="#fff" opacity={0.06} />)}
    {menu && <g transform="translate(540 470)">
      <rect x={-380} y={-130} width={760} height={260} rx={18} fill="#2B2B2B" stroke={INK} strokeWidth={10} />
      <T x={0} y={-72} size={46} color={GOLD} ls={4}>★ MENU ★</T>
      {[["BURGER COMBO", "$13.50"], ["LARGE FRIES", "$5.25"], ["SHAKE", "$5.25"]].map(([a, b], i) => (
        <g key={a}><T x={-330} y={-14 + i * 50} size={36} color="#fff" anchor="start" font="ProInter" weight={800}>{a}</T><T x={330} y={-14 + i * 50} size={38} color={GOLD} anchor="end">{b}</T></g>
      ))}
    </g>}
    <rect x={0} y={1040} width={W} height={H - 1040} fill="#8A4B2A" />
    <rect x={0} y={1040} width={W} height={34} fill="#B8693D" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={i * 150} y1={1074} x2={i * 150 + 40} y2={H} stroke="#6E3A1F" strokeWidth={6} />)}
    {/* tiled floor in front of the counter, so the cast has something to stand on */}
    <rect x={-60} y={GROUND} width={W + 120} height={H - GROUND + 60} fill="#F4D9B0" />
    {[0, 1, 2, 3, 4, 5].map((r) => { const ys = [0, 50, 125, 235, 390, 600], y0 = GROUND + ys[r], y1 = GROUND + (ys[r + 1] ?? 760); return Array.from({ length: 14 }).map((_, i) => { const X = (k: number, y: number) => 540 + (k - 7) * (120 + (y - GROUND) * 0.34); return (i + r) % 2 ? null : <path key={`${r}${i}`} d={`M${X(i, y0)} ${y0} L${X(i + 1, y0)} ${y0} L${X(i + 1, y1)} ${y1} L${X(i, y1)} ${y1} Z`} fill="#D9644A" opacity={0.55} />; }); })}
    <line x1={-60} y1={GROUND} x2={W + 60} y2={GROUND} stroke={INK} strokeWidth={9} />
  </g>
);

export const Terminal: React.FC<{ x: number; y: number; s?: number; children: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 -230 Q-150 -260 -120 -260 L120 -260 Q150 -260 150 -230 L160 210 Q160 240 130 240 L-130 240 Q-160 240 -160 210 Z" fill="#30343F" stroke={INK} strokeWidth={10} />
    <rect x={-118} y={-224} width={236} height={180} rx={12} fill="#CFF5E3" stroke={INK} strokeWidth={6} />
    <g transform="translate(0 -134)">{children}</g>
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-110 + (i % 3) * 78} y={-20 + Math.floor(i / 3) * 52} width={62} height={40} rx={8} fill={i === 9 ? RED : i === 11 ? GREEN : "#4A4F5C"} stroke={INK} strokeWidth={4} />)}
  </g>
);

export const Phone: React.FC<{ x: number; y: number; s?: number; r?: number; children: React.ReactNode }> = ({ x, y, s = 1, r = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-110} y={-200} width={220} height={400} rx={34} fill={INK} />
    <rect x={-96} y={-182} width={192} height={364} rx={24} fill="#F3F6FF" />
    <rect x={-30} y={-176} width={60} height={14} rx={7} fill={INK} />
    {children}
  </g>
);

export const Chalkboard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <rect width={W} height={H} fill="#3A2A1C" />
    {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={0} y={i * 64} width={W} height={2} fill="#000" opacity={0.15} />)}
    <rect x={40} y={330} width={1000} height={820} rx={10} fill="#B07A45" stroke={INK} strokeWidth={10} />
    <rect x={70} y={360} width={940} height={760} fill="#21463A" stroke={INK} strokeWidth={6} />
    <rect x={70} y={360} width={940} height={760} fill="url(#vig)" opacity={0.6} />
    {children}
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#5A3A22" />
    <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={8} />
  </g>
);

export const Chalk: React.FC<{ x: number; y: number; size: number; text: string; at: number; color?: string; anchor?: "start" | "middle" }> = ({ x, y, size, text, at, color = "#F4F1E6", anchor = "start" }) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [at, at + text.length * 1.4], [0, text.length], clamp));
  return <T x={x} y={y} size={size} color={color} anchor={anchor} op={0.95}>{text.slice(0, n)}</T>;
};

export const Sunset: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3B1C78" /><stop offset="0.45" stopColor="#E9467A" /><stop offset="0.75" stopColor="#FF9F43" /><stop offset="1" stopColor="#FFD27A" /></linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1E8FA8" /><stop offset="1" stopColor="#0B3B66" /></linearGradient>
        <clipPath id="sun"><circle cx={540} cy={900} r={260} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      <g clipPath="url(#sun)">
        <rect x={280} y={640} width={520} height={520} fill="#FFE27A" />
        {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={280} y={900 + i * 34 + ((f * 0.6) % 34)} width={520} height={10 + i * 2} fill="#FF8A5C" />)}
      </g>
      {/* skyline */}
      <path d="M0 1080 L0 960 L60 960 L60 900 L120 900 L120 990 L170 990 L170 860 L230 860 L230 1000 L300 1000 L300 930 L330 930 L330 1080 Z M740 1080 L740 940 L790 940 L790 860 L840 860 L840 820 L870 820 L870 900 L930 900 L930 980 L990 980 L990 910 L1040 910 L1040 960 L1080 960 L1080 1080 Z" fill="#2A1254" />
      {[[80, 930], [200, 890], [800, 900], [880, 850], [1010, 940]].map(([x, y], i) => <rect key={i} x={x} y={y} width={14} height={18} fill={GOLD} opacity={(Math.sin(f / 10 + i) + 1) / 2} />)}
      <rect x={0} y={1080} width={W} height={H - 1080} fill="url(#sea)" />
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={360 + Math.sin(f / 12 + i) * 30} y={1100 + i * 18} width={360 - i * 30} height={6} rx={3} fill="#FFE27A" opacity={0.6 - i * 0.06} />)}
      {/* palms */}
      {[[70, 1300, 1], [1010, 1320, -1]].map(([x, y, d], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${d} 1)`}>
          <path d="M0 0 Q30 -300 60 -560" stroke="#3A1E10" strokeWidth={34} fill="none" strokeLinecap="round" />
          {[-60, -20, 20, 60, 100].map((a, k) => <path key={k} d={`M60 -560 q${Math.cos(a * DEG) * 160} ${Math.sin(a * DEG) * 60 - 40} ${Math.cos(a * DEG) * 260} ${Math.sin(a * DEG) * 160 + 40}`} stroke="#1D5E3A" strokeWidth={36} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(f / 15 + k) * 3} 60 -560)`} />)}
        </g>
      ))}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#F2D59B" />
      <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={INK} strokeWidth={8} />
    </g>
  );
};

export const Burst: React.FC<{ c1: string; c2: string }> = ({ c1, c2 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect width={W} height={H} fill={c1} />
      <g transform={`translate(540 860) rotate(${f * 0.6})`}>
        {Array.from({ length: 20 }).map((_, i) => { const a = (i / 20) * Math.PI * 2, b = a + Math.PI / 20; return <path key={i} d={`M0 0 L${Math.cos(a) * 1600} ${Math.sin(a) * 1600} L${Math.cos(b) * 1600} ${Math.sin(b) * 1600} Z`} fill={c2} />; })}
      </g>
      {Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={(i % 10) * 112 + 50} cy={Math.floor(i / 10) * 300 + 120} r={8} fill="#000" opacity={0.07} />)}
    </g>
  );
};

/* ================= scenes ================= */
export const Cam: React.FC<{ z0?: number; z1?: number; cx?: number; cy?: number; punch?: number[]; children: React.ReactNode }> = ({ z0 = 1, z1 = 1.07, cx = 540, cy = 900, punch = [], children }) => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  let z = interpolate(f, [0, frames], [z0, z1], clamp);
  let sx = 0, sy = 0;
  punch.forEach((p) => { const d = f - p; if (d >= 0 && d < 14) { const k = Math.exp(-d / 4); z += 0.07 * k; sx += Math.sin(d * 2.7) * 14 * k; sy += Math.cos(d * 3.1) * 10 * k; } });
  return <g transform={`translate(${cx + sx} ${cy + sy}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
};

const Lobby1: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  return (
    <Cam z0={1.02} z1={1.1} cy={760}>
      <Lobby />
      <Spotlight x={540} />
      <Big x={540} y={640} size={230} text="17,000%" rot={-4 + Math.sin(f / 9) * 1.5} />
      <T x={540} y={735} size={44} color="#fff" font="ProInter" weight={900} ls={3}>INTEREST · FROM A $24 SWIPE</T>
      <Sparkles pts={[[160, 520], [930, 480], [880, 700], [210, 720], [540, 470]]} color={GOLD} />
      <Char id="s1" who="slick" x={540} s={0.78} mood="evil" look={[-0.2, -0.6]} armL={{ sh: 30, el: 70 }} armR={{ sh: 150, el: -10 }}
        holdL={(x, y) => <g transform={`translate(${x - 10} ${y - 20}) rotate(-15)`}><rect x={-44} y={-60} width={88} height={110} rx={6} fill="#fff" stroke={INK} strokeWidth={5} /><T x={0} y={-22} size={22} font="ProInter" weight={800}>RECEIPT</T><T x={0} y={26} size={44}>$24</T></g>} />
      <MoneyRain n={10} from={Math.round(frames * 0.55)} speed={0.8} />
    </Cam>
  );
};

const Swipe: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const swipe = ramp(f, frames * 0.32, frames * 0.48);
  const decline = pop(f, frames * 0.7);
  return (
    <Cam z0={1} z1={1.06} cy={820}>
      <Shop />
      <Phone x={250} y={760} s={0.95} r={-8}>
        <T x={0} y={-110} size={22} font="ProInter" weight={800} color="#555">CHECKING</T>
        <T x={0} y={-50} size={60} color={RED}>$11.40</T>
        <rect x={-80} y={-14} width={160} height={50} rx={10} fill="#FFE1E4" />
        <T x={0} y={20} size={22} font="ProInter" weight={900} color={RED}>LOW BALANCE</T>
        {[0, 1, 2].map((i) => <rect key={i} x={-80} y={60 + i * 34} width={160} height={20} rx={6} fill="#E2E6F0" />)}
      </Phone>
      <Terminal x={760} y={860} s={0.9}>
        <T x={0} y={-20} size={24} font="ProInter" weight={800} color="#2A6B4F">TOTAL</T>
        <T x={0} y={44} size={74} color={INK}>$24.00</T>
      </Terminal>
      {/* the card hand */}
      <g transform={`translate(${980 - swipe * 220} ${700 + swipe * 30}) rotate(${-20 + swipe * 10})`}>
        <path d="M60 40 L340 120" stroke={INK} strokeWidth={70} strokeLinecap="round" /><path d="M60 40 L340 120" stroke={GREEN} strokeWidth={52} strokeLinecap="round" />
        <rect x={-120} y={-60} width={170} height={108} rx={12} fill="url(#gold)" stroke={INK} strokeWidth={6} />
        <rect x={-120} y={-34} width={170} height={20} fill={INK} />
        <circle cx={40} cy={40} r={34} fill="#F4C6A0" stroke={INK} strokeWidth={6} />
      </g>
      {swipe >= 1 && <g transform={`translate(760 640) scale(${decline})`}>
        <rect x={-170} y={-50} width={340} height={100} rx={50} fill={RED} stroke={INK} strokeWidth={7} />
        <T x={0} y={18} size={52} color="#fff">DECLINE?</T>
      </g>}
      <Char id="s2" who="slick" x={230} y={GROUND + 60} s={0.62} mood="smirk" look={[0.8, 0]} lean={-6}
        armL={{ sh: 20, el: 10 }} armR={{ sh: 95, el: -40 }} />
    </Cam>
  );
};

const Fee: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const ok = f >= frames * 0.12;
  const stampAt = Math.round(frames * 0.52);
  const stamp = interpolate(f, [stampAt - 6, stampAt], [3, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const bal = f < frames * 0.2 ? 11.4 : f < stampAt ? -12.6 : -46.6;
  return (
    <Cam z0={1.04} z1={1.0} cy={800} punch={[stampAt]}>
      <Lobby tint="#5A0F2E" vaultSpin={f * 3} />
      <Spotlight x={300} w={300} />
      <Terminal x={760} y={840} s={0.9}>
        {ok ? <><T x={0} y={-20} size={26} font="ProInter" weight={900} color={GREEN}>APPROVED</T><T x={0} y={44} size={74}>$24.00</T></> : <T x={0} y={20} size={40}>...</T>}
      </Terminal>
      <Phone x={760} y={420} s={0.55}>
        <T x={0} y={-60} size={40} font="ProInter" weight={800} color="#555">BALANCE</T>
        <T x={0} y={40} size={92} color={bal < 0 ? RED : INK}>{bal < 0 ? `-$${Math.abs(bal).toFixed(2)}` : `$${bal.toFixed(2)}`}</T>
      </Phone>
      {f >= stampAt - 6 && (
        <g transform={`translate(700 860) rotate(-12) scale(${stamp})`} opacity={Math.min(1, (f - stampAt + 6) / 4)}>
          <rect x={-260} y={-110} width={520} height={220} rx={20} fill="rgba(255,255,255,0.9)" stroke={RED} strokeWidth={14} />
          <rect x={-240} y={-90} width={480} height={180} rx={12} fill="none" stroke={RED} strokeWidth={5} />
          <T x={0} y={-24} size={52} color={RED}>OVERDRAFT FEE</T>
          <T x={0} y={72} size={110} color={RED}>$34</T>
        </g>
      )}
      <CoinBurst x={300} y={700} at={stampAt} n={16} />
      <Char id="s3" who="slick" x={300} s={0.74} mood={f >= stampAt ? "evil" : "smirk"} look={[0.6, 0]}
        armL={f >= stampAt ? { sh: 160, el: 10 } : { sh: 20, el: 30 }} armR={f >= stampAt ? { sh: 160, el: 10 } : { sh: 80, el: 20 }} />
    </Cam>
  );
};

const MathScene: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const fin = Math.round(frames * 0.62);
  return (
    <Cam z0={1} z1={1.05} cy={760} punch={[fin + 10]}>
      <Chalkboard>
        <Chalk x={120} y={470} size={70} text="BORROWED:   $24" at={4} />
        <Chalk x={120} y={570} size={70} text="FEE:            $34" at={Math.round(frames * 0.18)} color="#FFB3B3" />
        <Chalk x={120} y={670} size={70} text="TIME:         3 DAYS" at={Math.round(frames * 0.34)} />
        <path d={`M110 715 L${110 + 860 * ramp(f, fin - 8, fin)} 715`} stroke="#F4F1E6" strokeWidth={8} strokeLinecap="round" />
        {f >= fin && <Big x={540} y={900} size={190} text="17,000%" fill="url(#gold)" s={pop(f, fin, 10)} />}
        {f >= fin && <T x={540} y={980} size={50} color="#F4F1E6" op={ramp(f, fin + 4, fin + 14)}>APR</T>}
        <T x={540} y={1090} size={24} color="#CFE7DA" font="ProInter" weight={700} op={0.85}>CFPB STUDY (2014). AVG. FEE TODAY ABOUT $27 (BANKRATE 2025)</T>
      </Chalkboard>
      <Char id="s4" who="slick" x={890} y={GROUND + 20} s={0.62} mood="smirk" look={[-0.8, -0.3]}
        armL={{ sh: 110, el: 20 }} armR={{ sh: 15, el: 20 }}
        holdL={(x, y, a) => <path d={`M${x} ${y} l${-Math.cos((a + 0) * DEG) * 0 - 230} ${-120}`} stroke="#8A5A2B" strokeWidth={12} strokeLinecap="round" />} />
    </Cam>
  );
};

const Crowd: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const lit = ramp(f, frames * 0.15, frames * 0.3);
  const bag = pop(f, frames * 0.5);
  const hot = [7, 18];
  return (
    <Cam z0={1.06} z1={1} cy={820}>
      <Lobby tint="#1E0A3A" />
      <rect width={W} height={H} fill="#000" opacity={0.35} />
      <T x={540} y={460} size={64} color="#fff">8% OF CUSTOMERS</T>
      <T x={540} y={530} size={44} color={GOLD} font="ProInter" weight={900}>PAY ABOUT 75% OF THE FEES</T>
      {Array.from({ length: 25 }).map((_, i) => {
        const cx = 120 + (i % 5) * 120, cy = 640 + Math.floor(i / 5) * 120;
        const on = hot.includes(i);
        const c = on ? interpolate(lit, [0, 1], [0, 1]) : 0;
        return (
          <g key={i} transform={`translate(${cx} ${cy + (on ? -Math.abs(Math.sin(f / 5)) * 8 * c : 0)})`}>
            {on && <circle r={62} fill={GOLD} opacity={0.35 * c} />}
            <circle cy={-22} r={20} fill={on ? (c > 0.5 ? "#F4C6A0" : "#6A5A86") : "#6A5A86"} stroke={INK} strokeWidth={5} />
            <path d="M-30 40 Q-30 2 0 2 Q30 2 30 40 Z" fill={on && c > 0.5 ? RED : "#6A5A86"} stroke={INK} strokeWidth={5} />
          </g>
        );
      })}
      <g transform={`translate(860 1040) scale(${bag})`}>
        <path d="M-110 -80 Q-150 120 0 130 Q150 120 110 -80 Q60 -120 0 -100 Q-60 -120 -110 -80 Z" fill="#C9A66B" stroke={INK} strokeWidth={8} />
        <path d="M-50 -110 Q0 -150 50 -110" stroke={INK} strokeWidth={10} fill="none" />
        <T x={0} y={70} size={90} color={INK}>75%</T>
      </g>
      <Char id="s5" who="slick" x={860} y={GROUND + 50} s={0.5} mood="evil" look={[-0.6, 0]} armL={{ sh: 140, el: 20 }} armR={{ sh: 40, el: 40 }} />
    </Cam>
  );
};

const Interrupt: React.FC = () => {
  const f = useCurrentFrame();
  const { frames } = useScene();
  const slide = ramp(f, 0, 9);
  const tog = ramp(f, frames * 0.42, frames * 0.5);
  const dec = pop(f, frames * 0.7);
  return (
    <Cam z0={1.08} z1={1.02} cy={860} punch={[2]}>
      <Burst c1="#FFD23F" c2="#FFE680" />
      <SpeedLines cx={540} cy={860} />
      <g transform={`translate(${(1 - slide) * 700} 0)`}>
        <g transform={`translate(300 470) scale(${pop(f, 2, 10)}) rotate(-6)`}>
          <path d="M-210 -90 L210 -110 L190 80 L60 90 L20 160 L0 90 L-200 80 Z" fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <T x={0} y={36} size={140} color={RED} stroke={INK} sw={6}>WAIT!</T>
        </g>
        <Phone x={790} y={720} s={1.15} r={6}>
          <T x={0} y={-120} size={22} font="ProInter" weight={900} color="#555">SETTINGS</T>
          <T x={-80} y={-60} size={24} font="ProInter" weight={800} anchor="start">Overdraft coverage</T>
          <T x={-80} y={-30} size={20} font="ProInter" weight={600} anchor="start" color="#666">(debit card &amp; ATM)</T>
          <g transform="translate(0 30)">
            <rect x={-60} y={-30} width={120} height={60} rx={30} fill={interpolate(tog, [0, 1], [1, 0]) > 0.5 ? GREEN : "#C6CBD6"} stroke={INK} strokeWidth={5} />
            <circle cx={30 - tog * 60} cy={0} r={24} fill="#fff" stroke={INK} strokeWidth={5} />
          </g>
          <T x={0} y={110} size={40} color={tog > 0.5 ? INK : GREEN}>{tog > 0.5 ? "OFF" : "ON"}</T>
        </Phone>
        <g transform={`translate(790 1080) scale(${dec}) rotate(-4)`}>
          <rect x={-200} y={-50} width={400} height={100} rx={18} fill={INK} />
          <T x={0} y={-2} size={44} color="#fff">DECLINED</T>
          <T x={0} y={36} size={28} color={MINT} font="ProInter" weight={900}>$0 OVERDRAFT FEE</T>
        </g>
        <Char id="d6" who="dex" x={330} y={GROUND + 40} s={0.8} mood={f < frames * 0.3 ? "angry" : "happy"} look={[0.7, 0]}
          armL={{ sh: 30, el: 20 }} armR={{ sh: 100, el: -30 }} />
      </g>
      <Char id="s6" who="slick" x={-10} y={GROUND + 120} s={0.55} mood="shock" look={[1, 0]} sweat lean={12} />
    </Cam>
  );
};

const Shush: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Cam z0={1.0} z1={1.08} cy={700}>
      <Lobby tint="#24103F" />
      <rect width={W} height={H} fill="#000" opacity={0.45} />
      <Spotlight x={540} w={420} />
      <Char id="s7" who="slick" x={540} y={GROUND + 520} s={1.45} mood="worried" look={[-0.4 + Math.sin(f / 6) * 0.6, 0]} sweat
        armL={{ sh: 10, el: 10 }} armR={{ sh: 150, el: 155 }} lean={Math.sin(f / 8) * 2} />
      <T x={540} y={470} size={70} color="#fff" op={0.9} font="ProAnton" ls={8}>SHHH...</T>
    </Cam>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { frames, platform } = useScene();
  const btn = pop(f, frames * 0.45);
  return (
    <Cam z0={1.04} z1={1} cy={860}>
      <Sunset />
      <g transform={`translate(540 440) scale(${pop(f, 3)})`}>
        <path d="M-300 -90 H300 a30 30 0 0 1 30 30 V60 a30 30 0 0 1 -30 30 H-120 L-190 160 L-176 90 H-300 a30 30 0 0 1 -30 -30 V-60 a30 30 0 0 1 30 -30 Z" fill="#fff" stroke={INK} strokeWidth={8} />
        <T x={0} y={-6} size={56}>EVER BEEN HIT BY ONE?</T>
        <T x={0} y={52} size={34} color="#666" font="ProInter" weight={900}>TELL ME IN THE COMMENTS</T>
      </g>
      <g transform={`translate(540 640) scale(${btn})`}>
        <rect x={-290} y={-62} width={580} height={124} rx={62} fill={RED} stroke={INK} strokeWidth={8} />
        <T x={0} y={-4} size={58} color="#fff">{platform === "youtube" ? "SUBSCRIBE" : "FOLLOW"}</T>
        <T x={0} y={40} size={30} color="#fff" font="ProInter" weight={900}>{HANDLE}</T>
      </g>
      <Char id="d8" who="dex" x={540} s={0.8} mood="happy" look={[0, 0.2]} armL={{ sh: 130, el: 30 }} armR={{ sh: 130, el: 30 }} />
      <g transform={`translate(${1090 - ramp(f, frames * 0.3, frames * 0.5) * 140} 0)`}>
        <Char id="s8" who="slick" x={0} y={GROUND + 30} s={0.55} mood="angry" look={[-1, 0]} lean={-10} />
      </g>
      <MoneyRain n={8} speed={0.6} area={[100, 980]} />
    </Cam>
  );
};

export const SCENES: Record<string, React.FC> = { lobby: Lobby1, swipe: Swipe, fee: Fee, math: MathScene, crowd: Crowd, interrupt: Interrupt, shush: Shush, cta: Cta };

export const SFX: Record<string, [string, number, number][]> = {
  swipe: [["beep", 0.47, 0.35]],
  fee: [["ching", 0.12, 0.4], ["thud", 0.52, 0.9], ["coins", 0.52, 0.5]],
  math: [["pop", 0.62, 0.5]],
  crowd: [["pop", 0.15, 0.4], ["coins", 0.5, 0.45]],
  interrupt: [["scratch", 0, 0.6], ["pop", 0.46, 0.5], ["beep", 0.7, 0.3]],
  cta: [["pop", 0.45, 0.5]],
};

/* ================= captions ================= */
const Captions: React.FC<{ text: string; who?: Who; mouth: number[] }> = ({ text, who, mouth }) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  // place words on voiced frames so captions follow the real speech
  const voiced: number[] = [];
  mouth.forEach((m, i) => { if (m > 0.12) voiced.push(i); });
  const w = words.map((x) => x.replace(/[^\w$%]/g, "").length + 1.5);
  const total = w.reduce((a, b) => a + b, 0);
  let acc = 0;
  const starts = w.map((x) => { const k = Math.floor((acc / total) * Math.max(1, voiced.length - 1)); acc += x; return voiced[k] ?? (acc / total) * mouth.length; });
  let cur = 0;
  starts.forEach((s, i) => { if (f >= s) cur = i; });
  const chunk = Math.floor(cur / 3) * 3;
  const hi = who === "dex" ? MINT : GOLD;
  const size = Math.min(102, 1950 / words.slice(chunk, chunk + 3).join(" ").length); // keep three long words on one line
  return (
    <div style={{ position: "absolute", top: 1318, left: 40, right: 40, height: 200, display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: "0 24px" }}>
      {words.slice(chunk, chunk + 3).map((wd, j) => {
        const i = chunk + j, on = i === cur, p = pop(f, starts[i], 6);
        return <span key={i} style={{ fontFamily: "ProAnton", fontSize: size, lineHeight: 1.1, textTransform: "uppercase", color: on ? hi : "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke", display: "inline-block", scale: on ? `${0.86 + 0.14 * p}` : "1", rotate: on ? `${(1 - p) * -4}deg` : "0deg", opacity: f >= starts[i] ? 1 : 0.35, textShadow: `0 8px 0 ${INK}` }}>{wd}</span>;
      })}
    </div>
  );
};

/* ================= wipe transition ================= */
const Wipe: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 11], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (t >= 1) return null;
  const x = t * 2600;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {[GOLD, GREEN, PURPLE].map((c, i) => <path key={c} d={`M${x - 400 + i * 140} 0 L${x + 2400} 0 L${x + 2400 - 900} ${H} L${x - 1300 + i * 140} ${H} Z`} fill={c} />)}
    </svg>
  );
};

/* ================= main ================= */
const framesFor = (ep: ProEpisode, d: Record<string, number>) =>
  ep.scenes.map((s, i) => Math.ceil(((d[s.id] ?? 2) + (i === 0 ? LEAD : 0) + (i === ep.scenes.length - 1 ? TAIL : PAD) + (s.hold ?? 0)) * FPS));

export const ToonPro: React.FC<ProProps> = ({ platform, episode, durations, mouth }) => {
  const frames = framesFor(episode, durations);
  const starts = frames.map((_, i) => frames.slice(0, i).reduce((a, b) => a + b, 0));
  const base = `episodes/${episode.id}`;
  const DUCK = 0.06, OPEN = 0.16;
  const musicVolume = (f: number) => {
    const i = Math.max(0, starts.findIndex((s, k) => f >= s && f < s + frames[k]));
    const vs = starts[i] + (i === 0 ? Math.round(LEAD * FPS) : 0);
    const ve = vs + Math.ceil((durations[episode.scenes[i].id] ?? 2) * FPS);
    const se = starts[i] + frames[i];
    if (i === episode.scenes.length - 1) return interpolate(f, [ve, se], [DUCK, OPEN * 1.4], clamp);
    return interpolate(f, [ve, ve + 4, se - 3, se], [DUCK, OPEN, OPEN, DUCK], clamp);
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#12062A" }}>
      <Audio src={staticFile(`${base}/music.wav`)} volume={musicVolume} />
      {starts.slice(1).map((s, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, s - 4)} durationInFrames={15} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.28} /></Sequence>
      ))}
      {episode.scenes.map((s, i) => {
        const V = SCENES[s.visual.type] ?? Lobby1;
        const vStart = i === 0 ? Math.round(LEAD * FPS) : 0;
        const m = mouth[s.id] ?? [];
        return (
          <Sequence key={s.id} name={s.id} from={starts[i]} durationInFrames={frames[i]}>
            <Sequence from={vStart} layout="none"><Audio src={staticFile(`${base}/vo/${s.id}.wav`)} /></Sequence>
            {((s.visual.sfx as [string, number, number][] | undefined) ?? SFX[s.visual.type] ?? []).map(([name, at, vol], k) => (
              <Sequence key={k} from={Math.round(at * frames[i])} durationInFrames={30} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
            ))}
            <SceneCtx.Provider value={{ frames: frames[i], platform, voiceStart: vStart, mouth: m, who: s.who, visual: s.visual }}>
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
                <Defs />
                <V />
                <rect width={W} height={H} fill="url(#vig)" />
              </svg>
            </SceneCtx.Provider>
            <Sequence from={vStart} layout="none"><Captions text={s.text} who={s.who} mouth={m} /></Sequence>
            {i > 0 && <Wipe />}
          </Sequence>
        );
      })}
      <div style={{ position: "absolute", top: 232, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: "ProInter", fontWeight: 900, fontSize: 36, color: INK, background: "#fff", border: `6px solid ${INK}`, borderRadius: 40, padding: "6px 30px", boxShadow: `6px 8px 0 ${INK}` }}>{HANDLE}</div>
      </div>
    </AbsoluteFill>
  );
};

const calc: CalculateMetadataFunction<ProProps> = ({ props }) => ({ durationInFrames: framesFor(props.episode, props.durations).reduce((a, b) => a + b, 0) });
const sample: ProProps = { platform: "tiktok", durations: { a: 2 }, mouth: { a: [] }, episode: { id: "sample", title: "Sample", scenes: [{ id: "a", who: "slick", text: "Hello there.", visual: { type: "lobby" } }] } };
export const ToonProComposition = () => (
  <Composition id="ToonPro" component={ToonPro} defaultProps={sample} calculateMetadata={calc} durationInFrames={60} fps={FPS} width={W} height={H} />
);
