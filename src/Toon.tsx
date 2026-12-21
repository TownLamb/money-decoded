import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

/*
 * Character-cartoon Money Decoded short (theme "toon").
 * Original cast: DEX (green hoodie, the viewer) and SLICK (purple suit, the money trap).
 * Episode JSON like Explainer; each scene's visual.type picks a hand-made scene below.
 */

loadFont({ family: "ToonAnton", url: staticFile("fonts/Anton.ttf") });
loadFont({ family: "ToonInter", url: staticFile("fonts/Inter.ttf"), weight: "100 900" });

const FPS = 30;
const PAD = 0.5;
const LEAD = 0.35; // breath before the first line
const TAIL = 1.2; // hold on the follow screen after the last line
const HANDLE = "@moneydecoded305";
const W = 1080;
const GROUND = 1235;
const INK = "#141414";
const CREAM = "#FFF6E0";
const YEL = "#FFD23F";
const RED = "#E63946";
const GREEN = "#22B573";

type PlatformName = "tiktok" | "youtube";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Visual = { type: string; [k: string]: any };
export type ToonScene = { id: string; text: string; say?: string; visual: Visual };
export type ToonEpisode = { id: string; title: string; scenes: ToonScene[] };
export type ToonProps = { platform: PlatformName; episode: ToonEpisode; durations: Record<string, number> };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const springy = Easing.bezier(0.34, 1.7, 0.64, 1);
const pop = (f: number, s: number, len = 12) => interpolate(f, [s, s + len], [0, 1], { ...clamp, easing: springy });
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { ...clamp, easing: ease });

const SceneCtx = React.createContext<{ frames: number; platform: PlatformName; frozen: boolean }>({ frames: 90, platform: "tiktok", frozen: false });
const useF = () => {
  const f = useCurrentFrame();
  return React.useContext(SceneCtx).frozen ? 0 : f;
};

/* ---------------- characters ---------------- */
type Mood = "neutral" | "worried" | "shock" | "happy" | "evil" | "smirk";
type Hold = (x: number, y: number) => React.ReactNode;
type CharProps = {
  who: "dex" | "slick"; x: number; y?: number; s?: number; mood: Mood;
  armL?: number; armR?: number; flip?: boolean; bob?: number; lean?: number;
  holdL?: Hold; holdR?: Hold; run?: boolean; sweat?: boolean; pockets?: boolean;
};

const arm = (side: -1 | 1, angle: number, sx: number, sy: number, len: number) => {
  const a = (angle * Math.PI) / 180;
  return { x: sx + side * Math.sin(a) * len, y: sy + Math.cos(a) * len };
};

const Face: React.FC<{ mood: Mood; blink: boolean; slick: boolean }> = ({ mood, blink, slick }) => {
  const eye = (cx: number) => {
    if (mood === "happy" || blink) return <path key={cx} d={`M${cx - 20} -8 Q${cx} ${mood === "happy" ? -32 : -2} ${cx + 20} -8`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />;
    const big = mood === "shock";
    return (
      <g key={cx}>
        <ellipse cx={cx} cy={-12} rx={big ? 26 : 19} ry={big ? 30 : 23} fill="#fff" stroke={INK} strokeWidth={6} />
        <circle cx={cx + (mood === "smirk" || mood === "evil" ? 4 : 0)} cy={-8} r={big ? 7 : 10} fill={INK} />
      </g>
    );
  };
  const brows: Record<Mood, React.ReactNode> = {
    neutral: <><path d="M-62 -52 L-22 -50" /><path d="M22 -50 L62 -52" /></>,
    worried: <><path d="M-62 -44 L-22 -60" /><path d="M22 -60 L62 -44" /></>,
    shock: <><path d="M-64 -66 Q-42 -80 -20 -68" /><path d="M20 -68 Q42 -80 64 -66" /></>,
    happy: <><path d="M-60 -56 Q-42 -64 -24 -56" /><path d="M24 -56 Q42 -64 60 -56" /></>,
    evil: <><path d="M-66 -60 L-18 -36" /><path d="M18 -36 L66 -60" /></>,
    smirk: <><path d="M-62 -50 L-22 -46" /><path d="M22 -58 Q44 -70 64 -60" /></>,
  };
  const mouth: Record<Mood, React.ReactNode> = {
    neutral: <path d="M-26 38 Q0 54 26 38" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />,
    worried: <path d="M-30 48 Q-15 36 0 46 Q15 56 30 44" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />,
    shock: <ellipse cx={0} cy={50} rx={24} ry={32} fill={INK} />,
    happy: <path d="M-42 30 Q0 30 42 30 Q36 78 0 78 Q-36 78 -42 30 Z" fill={INK} />,
    evil: (
      <g>
        <path d="M-56 26 Q0 44 56 26 Q44 74 0 76 Q-44 74 -56 26 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-50 44 L50 44" stroke={INK} strokeWidth={4} />
        {[-30, -10, 10, 30].map((x) => <path key={x} d={`M${x} 32 L${x} 70`} stroke={INK} strokeWidth={3} />)}
        {slick && <rect x={11} y={33} width={18} height={10} fill={YEL} />}
      </g>
    ),
    smirk: <path d="M-24 44 Q10 50 36 30" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />,
  };
  return (
    <g>
      {eye(-40)}
      {eye(40)}
      <g stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none">{brows[mood]}</g>
      {mood === "evil" && !blink && <><path d="M-62 -26 L-18 -14 L-18 -40 Z" fill={slick ? "#E8B48C" : "#F2C4A0"} /><path d="M62 -26 L18 -14 L18 -40 Z" fill={slick ? "#E8B48C" : "#F2C4A0"} /></>}
      {slick && <path d="M-34 24 Q-16 14 0 22 Q16 14 34 24" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />}
      {mouth[mood]}
    </g>
  );
};

const Char: React.FC<CharProps> = ({ who, x, y = GROUND, s = 1, mood, armL = 12, armR = 12, flip, bob = 1, lean = 0, holdL, holdR, run, sweat, pockets }) => {
  const f = useCurrentFrame();
  const slick = who === "slick";
  const skin = slick ? "#E8B48C" : "#F2C4A0";
  const body = slick ? "#5B2C83" : GREEN;
  const legLen = slick ? 210 : 175;
  const hip = -legLen;
  const neck = hip - (slick ? 230 : 200);
  const headY = neck - 110;
  const by = Math.sin(f / (run ? 2.2 : 7)) * (run ? 10 : 6) * bob;
  const blink = f % 97 > 92;
  const sh = neck + 22;
  const L = arm(-1, armL, -68, sh, slick ? 165 : 150);
  const R = arm(1, armR, 68, sh, slick ? 165 : 150);
  const legSwing = run ? Math.sin(f / 2.2) * 26 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={18} fill="rgba(0,0,0,0.12)" />
      <g transform={`translate(0 ${-Math.abs(by)}) rotate(${lean} 0 ${hip})`}>
        {/* legs */}
        {[-1, 1].map((sd) => {
          const fx = sd * 40 + sd * legSwing;
          return (
            <g key={sd}>
              {slick && <path d={`M${sd * 30} ${hip} L${fx} -14`} stroke={INK} strokeWidth={44} strokeLinecap="round" />}
              <path d={`M${sd * 30} ${hip} L${fx} -14`} stroke={slick ? body : INK} strokeWidth={slick ? 30 : 15} strokeLinecap="round" />
              {slick
                ? <path d={`M${fx - 24} -18 L${fx + sd * 62} -6 Q${fx + sd * 70} 6 ${fx} 6 L${fx - 24 * sd} 4 Z`} fill={INK} />
                : <ellipse cx={fx + sd * 14} cy={-6} rx={40} ry={19} fill="#fff" stroke={INK} strokeWidth={8} />}
            </g>
          );
        })}
        {/* back arm (left) */}
        <path d={`M-68 ${sh} L${L.x} ${L.y}`} stroke={INK} strokeWidth={50} strokeLinecap="round" />
        <path d={`M-68 ${sh} L${L.x} ${L.y}`} stroke={body} strokeWidth={34} strokeLinecap="round" />
        {/* torso */}
        <path d={`M-78 ${neck} Q0 ${neck - 18} 78 ${neck} L92 ${hip + 8} Q0 ${hip + 26} -92 ${hip + 8} Z`} fill={body} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {slick ? (
          <g>
            {[-60, -30, 30, 60].map((px) => <path key={px} d={`M${px} ${neck + 10} L${px * 1.12} ${hip}`} stroke="rgba(255,255,255,0.22)" strokeWidth={4} />)}
            <path d={`M-34 ${neck - 6} L0 ${neck + 92} L34 ${neck - 6} Z`} fill="#fff" stroke={INK} strokeWidth={6} />
            <path d={`M-26 ${neck + 30} Q0 ${neck + 70} 26 ${neck + 30}`} stroke={YEL} strokeWidth={8} fill="none" />
            <circle cx={0} cy={neck + 66} r={10} fill={YEL} stroke={INK} strokeWidth={4} />
            <path d={`M-34 ${neck - 6} L-58 ${neck + 120} M34 ${neck - 6} L58 ${neck + 120}`} stroke={INK} strokeWidth={6} />
          </g>
        ) : (
          <g>
            <path d={`M-50 ${hip - 10} Q0 ${hip - 60} 50 ${hip - 10}`} stroke={INK} strokeWidth={6} fill="none" />
            <circle cx={0} cy={neck + 70} r={30} fill="#fff" stroke={INK} strokeWidth={6} />
            <text x={0} y={neck + 84} textAnchor="middle" fontFamily="ToonAnton" fontSize={40} fill={GREEN}>$</text>
            <path d={`M-18 ${neck + 4} L-22 ${neck + 40} M18 ${neck + 4} L22 ${neck + 40}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
        {pockets && [-1, 1].map((sd) => (
          <path key={sd} d={`M${sd * 92} ${hip + 4} q${sd * 40} 10 ${sd * 46} 44 q${-sd * 26} 8 ${-sd * 50} -26 Z`} fill="#fff" stroke={INK} strokeWidth={6} />
        ))}
        {/* front arm (right) */}
        <path d={`M68 ${sh} L${R.x} ${R.y}`} stroke={INK} strokeWidth={50} strokeLinecap="round" />
        <path d={`M68 ${sh} L${R.x} ${R.y}`} stroke={body} strokeWidth={34} strokeLinecap="round" />
        {/* head */}
        <g transform={`translate(0 ${headY})`}>
          <circle cx={-118} cy={6} r={22} fill={skin} stroke={INK} strokeWidth={7} />
          <circle cx={118} cy={6} r={22} fill={skin} stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={0} r={122} fill={skin} stroke={INK} strokeWidth={9} />
          {slick ? (
            <g>
              <path d="M-118 -30 Q-110 -128 0 -126 Q110 -128 118 -30 Q90 -84 0 -86 Q-90 -84 -118 -30 Z" fill={INK} />
              <path d="M-40 -110 Q10 -122 60 -104" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.7} />
            </g>
          ) : (
            <path d="M-92 -78 Q-70 -150 -6 -124 Q20 -168 54 -124 Q104 -136 96 -74 Q60 -104 18 -96 Q-30 -112 -92 -78 Z" fill="#3B2416" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          )}
          <Face mood={mood} blink={blink} slick={slick} />
          {sweat && <path d="M100 -60 q14 24 0 34 q-14 -10 0 -34 Z" fill="#7CC6FF" stroke={INK} strokeWidth={4} transform={`translate(0 ${(f % 30) * 1.4})`} opacity={1 - (f % 30) / 34} />}
        </g>
        {/* hands + held items */}
        <circle cx={L.x} cy={L.y} r={24} fill={skin} stroke={INK} strokeWidth={7} />
        {holdL?.(L.x, L.y)}
        <circle cx={R.x} cy={R.y} r={24} fill={skin} stroke={INK} strokeWidth={7} />
        {holdR?.(R.x, R.y)}
      </g>
    </g>
  );
};

/* ---------------- props ---------------- */
const Cash: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${-i * 6} ${-i * 12})`}>
        <rect x={-70} y={-36} width={140} height={72} rx={8} fill="#7BD389" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={0} r={22} fill="#4CAF6A" stroke={INK} strokeWidth={4} />
        <text x={0} y={13} textAnchor="middle" fontFamily="ToonAnton" fontSize={36} fill="#fff">$</text>
      </g>
    ))}
  </g>
);

const Tag: React.FC<{ x: number; y: number; text: string; s?: number; color?: string; rot?: number }> = ({ x, y, text, s = 1, color = YEL, rot = -8 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-90 -50 L70 -50 L110 0 L70 50 L-90 50 Z" fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={72} cy={0} r={10} fill={CREAM} stroke={INK} strokeWidth={5} />
    <text x={-12} y={24} textAnchor="middle" fontFamily="ToonAnton" fontSize={66} fill={INK}>{text}</text>
  </g>
);

const Panel: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; rot?: number; children?: React.ReactNode }> = ({ x, y, w, h, fill = "#fff", rot = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 12} y={-h / 2 + 14} width={w} height={h} rx={26} fill={INK} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={fill} stroke={INK} strokeWidth={8} />
    {children}
  </g>
);

const T: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; color?: string; anchor?: "start" | "middle" | "end"; stroke?: string; sw?: number; font?: string; weight?: number; op?: number }> = ({ x, y, size, children, color = INK, anchor = "middle", stroke, sw = 0, font = "ToonAnton", weight, op = 1 }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={weight} fontSize={size} fill={color} stroke={stroke} strokeWidth={sw} paintOrder="stroke" strokeLinejoin="round" opacity={op}>{children}</text>
);

const Burst: React.FC<{ color: string; cy?: number }> = ({ color, cy = 820 }) => {
  const f = useCurrentFrame();
  const rays = 18;
  return (
    <g transform={`translate(540 ${cy}) rotate(${f * 0.35})`}>
      {Array.from({ length: rays }).map((_, i) => {
        const a = (i / rays) * Math.PI * 2;
        const b = a + Math.PI / rays;
        return <path key={i} d={`M0 0 L${Math.cos(a) * 1400} ${Math.sin(a) * 1400} L${Math.cos(b) * 1400} ${Math.sin(b) * 1400} Z`} fill={color} opacity={0.16} />;
      })}
      <circle r={330} fill={color} opacity={0.12} />
    </g>
  );
};

const Stage: React.FC<{ color: string; children: React.ReactNode; cy?: number }> = ({ color, children, cy }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect width={1080} height={1920} fill={CREAM} />
    <Burst color={color} cy={cy} />
    <rect x={0} y={GROUND} width={1080} height={1920 - GROUND} fill={color} opacity={0.18} />
    <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={INK} strokeWidth={8} />
    {children}
  </svg>
);

/* ---------------- scenes ---------------- */
const Hook: React.FC = () => {
  const f = useF();
  const wob = Math.sin(f / 5) * 2;
  return (
    <Stage color={RED}>
      <Panel x={540} y={500} w={920} h={300} rot={-3}>
        <T x={-300} y={20} size={150} anchor="middle">$15</T>
        <T x={-300} y={100} size={50} color="#555">FEE</T>
        <T x={-150} y={20} size={110}>=</T>
        <g transform={`rotate(${-6 + wob} 160 0)`}>
          <T x={160} y={40} size={200} color={RED} stroke={INK} sw={10}>400%</T>
        </g>
        <T x={160} y={112} size={38} color="#555" font="ToonInter" weight={800}>INTEREST (APR)</T>
      </Panel>
      <Char who="slick" x={540} s={0.8} mood="evil" armR={140} armL={140}
        holdR={(x, y) => <Tag x={x + 40} y={y - 70} text="$15" rot={-14} />}
        holdL={(x, y) => <Cash x={x - 20} y={y - 50} s={0.9} rot={10} />} />
    </Stage>
  );
};

const Broke: React.FC = () => {
  const f = useF();
  const { frames } = React.useContext(SceneCtx);
  const moth = ramp(f, 4, frames);
  return (
    <Stage color="#3A86FF">
      <Char who="dex" x={380} mood="worried" armL={52} armR={52} pockets sweat />
      <g transform={`translate(${470 + moth * 120} ${700 - moth * 260}) rotate(${Math.sin(f / 2) * 20})`} opacity={1 - moth * 0.6}>
        <ellipse cx={-18} cy={0} rx={22} ry={12} fill="#BBB" stroke={INK} strokeWidth={4} transform={`scale(1 ${0.4 + Math.abs(Math.sin(f / 1.5))})`} />
        <ellipse cx={18} cy={0} rx={22} ry={12} fill="#BBB" stroke={INK} strokeWidth={4} transform={`scale(1 ${0.4 + Math.abs(Math.sin(f / 1.5))})`} />
        <circle r={7} fill={INK} />
      </g>
      <g transform={`translate(760 520) scale(${pop(f, 3)})`}>
        <circle cx={-170} cy={200} r={14} fill="#fff" stroke={INK} strokeWidth={5} />
        <circle cx={-130} cy={150} r={22} fill="#fff" stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={0} rx={210} ry={140} fill="#fff" stroke={INK} strokeWidth={8} />
        <T x={0} y={-40} size={44} color="#555" font="ToonInter" weight={800}>NEED</T>
        <T x={0} y={70} size={130} color={GREEN} stroke={INK} sw={6}>$300</T>
      </g>
      <g transform={`translate(820 960) scale(${pop(f, 14)}) rotate(5)`}>
        <rect x={-130} y={-110} width={260} height={230} rx={16} fill="#fff" stroke={INK} strokeWidth={8} />
        <rect x={-130} y={-110} width={260} height={60} rx={16} fill={RED} stroke={INK} strokeWidth={8} />
        <T x={0} y={-62} size={40} color="#fff">PAYDAY</T>
        {Array.from({ length: 12 }).map((_, i) => {
          const cx = -90 + (i % 4) * 60, cy = -10 + Math.floor(i / 4) * 52;
          const crossed = i < Math.floor(ramp(f, 16, 60) * 11);
          return (
            <g key={i}>
              <rect x={cx - 22} y={cy - 20} width={44} height={40} rx={6} fill={i === 11 ? YEL : "#F1F1F1"} stroke={INK} strokeWidth={3} />
              {crossed && <path d={`M${cx - 14} ${cy - 12} L${cx + 14} ${cy + 12} M${cx + 14} ${cy - 12} L${cx - 14} ${cy + 12}`} stroke={RED} strokeWidth={5} />}
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

const Deal: React.FC = () => {
  const f = useF();
  const { frames } = React.useContext(SceneCtx);
  const give = ramp(f, frames * 0.55, frames * 0.75);
  const lines = [
    { a: 0.08, l: "BORROW", r: "$300", c: INK },
    { a: 0.3, l: "FEE ($15 PER $100)", r: "$45", c: RED },
    { a: 0.6, l: "PAY BACK", r: "$345", c: INK },
    { a: 0.78, l: "DUE IN", r: "14 DAYS", c: INK },
  ];
  return (
    <Stage color="#8338EC">
      <g transform={`translate(0 ${(1 - ramp(f, 0, 10)) * -500})`}>
        <Panel x={540} y={480} w={780} h={350}>
          <T x={0} y={-120} size={54}>PAYDAY LOAN</T>
          <line x1={-330} y1={-96} x2={330} y2={-96} stroke={INK} strokeWidth={4} strokeDasharray="12 10" />
          {lines.map((ln, i) => {
            const o = ramp(f, frames * ln.a, frames * ln.a + 8);
            return (
              <g key={i} opacity={o} transform={`translate(${(1 - o) * 40} 0)`}>
                <T x={-330} y={-40 + i * 62} size={34} anchor="start" font="ToonInter" weight={800} color="#444">{ln.l}</T>
                <T x={330} y={-36 + i * 62} size={50} anchor="end" color={ln.c}>{ln.r}</T>
              </g>
            );
          })}
        </Panel>
      </g>
      <Char who="slick" x={290} s={0.84} mood="smirk" armR={78 - give * 8} armL={10}
        holdR={(x, y) => (give < 0.5 ? <Cash x={x + 20} y={y - 10} s={0.8} /> : null)} />
      <Char who="dex" x={800} s={0.9} flip mood={give > 0.5 ? "happy" : "neutral"} armR={70} armL={14}
        holdR={(x, y) => (give >= 0.5 ? <Cash x={x} y={y - 10} s={0.8} rot={-8} /> : null)} />
      {give > 0 && give < 1 && <Cash x={420 + give * 190} y={880 - Math.sin(give * Math.PI) * 90} s={0.8} rot={give * 30} />}
    </Stage>
  );
};

const Apr: React.FC = () => {
  const f = useF();
  const { frames } = React.useContext(SceneCtx);
  const k = ramp(f, frames * 0.35, frames * 0.8);
  const v = Math.round(15 + (391 - 15) * k);
  const stamp = pop(f, frames * 0.8, 10);
  const shake = k > 0 && k < 1 ? Math.sin(f * 2.3) * 6 : 0;
  return (
    <Stage color={RED}>
      <T x={540} y={390} size={42} color="#444" font="ToonInter" weight={800}>15% EVERY 2 WEEKS, ALL YEAR</T>
      <g transform={`translate(${540 + shake} 690)`}>
        <T x={0} y={0} size={260} color={k > 0.6 ? RED : INK} stroke={INK} sw={k > 0.6 ? 10 : 0}>{`${v}%`}</T>
        <T x={0} y={80} size={64} color="#444">APR</T>
      </g>
      <g transform={`translate(790 830) rotate(-10) scale(${stamp})`} opacity={stamp > 0 ? 1 : 0}>
        <rect x={-210} y={-56} width={420} height={112} rx={14} fill="none" stroke={RED} strokeWidth={10} />
        <T x={0} y={24} size={66} color={RED}>ALMOST 400%</T>
      </g>
      <Char who="dex" x={420} s={0.78} mood={k > 0.3 ? "shock" : "neutral"} armL={k > 0.3 ? 160 : 10} armR={k > 0.3 ? 160 : 10} sweat={k > 0.3} />
      <Char who="slick" x={1000} s={0.82} mood="smirk" armL={20} armR={10} lean={-8} />
    </Stage>
  );
};

const Rollover: React.FC = () => {
  const f = useF();
  const { frames } = React.useContext(SceneCtx);
  const spin = f * 4;
  const t1 = pop(f, frames * 0.25), t2 = pop(f, frames * 0.45), owe = pop(f, frames * 0.62);
  return (
    <Stage color="#FB8500" cy={860}>
      <g transform="translate(540 870)">
        <circle r={300} fill="#fff" stroke={INK} strokeWidth={10} />
        <g transform={`rotate(${spin})`}>
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 6) * 290} y2={Math.sin((i * Math.PI) / 6) * 290} stroke="#DDD" strokeWidth={6} />)}
          {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 12) * 282} cy={Math.sin((i * Math.PI) / 12) * 282} r={8} fill={INK} />)}
        </g>
        <circle r={30} fill={INK} />
        <path d="M-60 300 L-110 370 M60 300 L110 370" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      </g>
      <g transform="translate(540 1150) scale(0.62)">
        <Char who="dex" x={0} y={0} mood="worried" run armL={70} armR={-30} sweat />
      </g>
      <g transform="translate(540 870)">
        <path id="arc" d="M-330 0 A330 330 0 0 1 330 0" fill="none" />
        <text fontFamily="ToonAnton" fontSize={64} fill={RED} letterSpacing={6}>
          <textPath href="#arc" startOffset="50%" textAnchor="middle">ROLLOVER</textPath>
        </text>
      </g>
      <g transform={`translate(160 520) scale(${t1})`}><Tag x={0} y={0} text="+$45" color={YEL} rot={-10} /></g>
      <g transform={`translate(170 680) scale(${t2})`}><Tag x={0} y={0} text="+$45" color={YEL} rot={6} /></g>
      <g transform={`translate(860 420) scale(${owe}) rotate(4)`}>
        <Panel x={0} y={0} w={330} h={170} fill={YEL}>
          <T x={0} y={-22} size={40} font="ToonInter" weight={800} color="#333">STILL OWE</T>
          <T x={0} y={60} size={90}>$300</T>
        </Panel>
      </g>
    </Stage>
  );
};

const Compare: React.FC = () => {
  const f = useF();
  const { frames } = React.useContext(SceneCtx);
  const g1 = ramp(f, 6, 26), g2 = ramp(f, frames * 0.45, frames * 0.6);
  const H = 520, base = GROUND;
  const bar = (x: number, h: number, color: string, label: string, val: string, g: number) => (
    <g>
      <rect x={x - 110} y={base - h * g} width={220} height={h * g} fill={color} stroke={INK} strokeWidth={8} />
      <T x={x} y={base - h * g - 24} size={96} op={g > 0.05 ? 1 : 0}>{val}</T>
      <T x={x} y={base + 70} size={42} font="ToonInter" weight={900}>{label}</T>
    </g>
  );
  return (
    <Stage color={GREEN}>
      <T x={540} y={410} size={64}>COST TO BORROW $100</T>
      <T x={540} y={470} size={42} color="#444" font="ToonInter" weight={800}>FOR 2 WEEKS</T>
      {bar(300, H, RED, "PAYDAY LOAN", "$15", g1)}
      {bar(640, (H * 1.25) / 15, GREEN, "30% APR CARD", "$1.25", g2)}
      <Char who="dex" x={900} s={0.62} mood={g2 > 0.5 ? "shock" : "neutral"} armL={g2 > 0.5 ? 96 : 20} armR={12} />
    </Stage>
  );
};

const Cta: React.FC = () => {
  const f = useF();
  const { frames, platform } = React.useContext(SceneCtx);
  const sneak = ramp(f, 0, frames);
  const btn = pop(f, frames * 0.5);
  return (
    <Stage color="#00B4D8">
      <g transform={`translate(${540} 410) scale(${pop(f, 2)})`}>
        <path d="M-260 -100 H260 a30 30 0 0 1 30 30 V60 a30 30 0 0 1 -30 30 H-120 L-180 150 L-170 90 H-260 a30 30 0 0 1 -30 -30 V-70 a30 30 0 0 1 30 -30 Z" fill="#fff" stroke={INK} strokeWidth={8} />
        <T x={0} y={-6} size={58}>DID YOU KNOW?</T>
        <T x={0} y={56} size={36} color="#555" font="ToonInter" weight={800}>TELL ME IN THE COMMENTS</T>
      </g>
      <Char who="dex" x={430} s={0.82} mood="happy" armL={128} armR={128} />
      <T x={700} y={900} size={170} color={YEL} stroke={INK} sw={10}>?</T>
      <g transform={`translate(${820 + sneak * 320} 0)`}>
        <Char who="slick" x={0} s={0.7} mood="evil" lean={10} armR={60} armL={-20}
          holdR={(x, y) => (
            <g transform={`translate(${x + 20} ${y + 40})`}>
              <path d="M-60 -40 Q-70 60 0 70 Q70 60 60 -40 Q30 -64 0 -50 Q-30 -64 -60 -40 Z" fill="#C9A66B" stroke={INK} strokeWidth={7} />
              <T x={0} y={40} size={62}>$</T>
            </g>
          )} />
      </g>
      <g transform={`translate(540 640) scale(${btn})`}>
        <rect x={-300} y={-62} width={600} height={124} rx={62} fill={RED} stroke={INK} strokeWidth={8} />
        <T x={0} y={-2} size={56} color="#fff">{platform === "youtube" ? "SUBSCRIBE" : "FOLLOW"}</T>
        <T x={0} y={42} size={30} color="#fff" font="ToonInter" weight={800}>{HANDLE}</T>
      </g>
    </Stage>
  );
};

const SCENES: Record<string, React.FC> = { hook: Hook, broke: Broke, deal: Deal, apr: Apr, rollover: Rollover, compare: Compare, cta: Cta };

/* ---------------- captions ---------------- */
const Captions: React.FC<{ text: string; seconds: number }> = ({ text, seconds }) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  const w = words.map((x) => x.length + 2);
  const total = w.reduce((a, b) => a + b, 0);
  const starts: number[] = [];
  w.reduce((acc, x) => { starts.push((acc / total) * seconds * 0.96 * FPS); return acc + x; }, 0);
  let cur = 0;
  starts.forEach((s, i) => { if (f >= s) cur = i; });
  const chunk = Math.floor(cur / 3) * 3;
  const shown = words.slice(chunk, chunk + 3);
  return (
    <div style={{ position: "absolute", top: 1300, left: 40, right: 40, height: 210, display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: "0 26px" }}>
      {shown.map((wd, j) => {
        const i = chunk + j;
        const on = i === cur;
        const p = pop(f, starts[i], 6);
        return (
          <span key={i} style={{ fontFamily: "ToonAnton", fontSize: 104, lineHeight: 1.1, textTransform: "uppercase", color: on ? YEL : "#fff", WebkitTextStroke: `16px ${INK}`, paintOrder: "stroke", scale: on ? `${0.85 + 0.15 * p}` : "1", display: "inline-block", opacity: f >= starts[i] ? 1 : 0.35 }}>{wd}</span>
        );
      })}
    </div>
  );
};

/* ---------------- main ---------------- */
const sceneFrames = (ep: ToonEpisode, d: Record<string, number>) =>
  ep.scenes.map((s, i) => Math.ceil(((d[s.id] ?? 2) + (i === 0 ? LEAD : 0) + (i === ep.scenes.length - 1 ? TAIL : PAD)) * FPS));

const Enter: React.FC<{ skip: boolean; children: React.ReactNode }> = ({ skip, children }) => {
  const f = useCurrentFrame();
  if (skip) return <>{children}</>;
  const t = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: ease });
  return <AbsoluteFill style={{ scale: `${1.14 - 0.14 * t}`, opacity: Math.min(1, t * 2) }}>{children}</AbsoluteFill>;
};

export const Toon: React.FC<ToonProps> = ({ platform, episode, durations }) => {
  const frames = sceneFrames(episode, durations);
  const starts = frames.map((_, i) => frames.slice(0, i).reduce((a, b) => a + b, 0));
  const base = `episodes/${episode.id}`;
  const DUCK = 0.07, OPEN = 0.2;
  const musicVolume = (f: number) => {
    const i = Math.max(0, starts.findIndex((s, k) => f >= s && f < s + frames[k]));
    const voiceEnd = starts[i] + Math.ceil(((durations[episode.scenes[i].id] ?? 2) + (i === 0 ? LEAD : 0)) * FPS);
    const sceneEnd = starts[i] + frames[i];
    if (i === episode.scenes.length - 1) return interpolate(f, [voiceEnd, sceneEnd], [DUCK, OPEN], clamp);
    return interpolate(f, [voiceEnd, voiceEnd + 4, sceneEnd - 3, sceneEnd], [DUCK, OPEN, OPEN, DUCK], clamp);
  };
  const chingAt = (type: string, n: number) => (type === "deal" ? n * 0.6 : type === "apr" ? n * 0.8 : -1);
  return (
    <AbsoluteFill style={{ backgroundColor: CREAM }}>
      <Audio src={staticFile(`${base}/music.wav`)} volume={musicVolume} />
      {starts.slice(1).map((s, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, s - 6)} durationInFrames={15} layout="none">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} />
        </Sequence>
      ))}
      {episode.scenes.map((s, i) => {
        const isLoop = s.visual.type === "loop";
        const shown = isLoop ? episode.scenes[0] : s;
        const V = SCENES[shown.visual.type] ?? Hook;
        const c = chingAt(s.visual.type, frames[i]);
        return (
          <Sequence key={s.id} name={s.id} from={starts[i]} durationInFrames={frames[i]}>
            <Sequence from={i === 0 ? Math.round(LEAD * FPS) : 0} layout="none"><Audio src={staticFile(`${base}/vo/${s.id}.wav`)} /></Sequence>
            {c > 0 && <Sequence from={Math.round(c)} durationInFrames={20} layout="none"><Audio src={staticFile("sfx/ching.wav")} volume={0.4} /></Sequence>}
            <Enter skip={i === 0 || isLoop}>
              <SceneCtx.Provider value={{ frames: frames[i], platform, frozen: isLoop }}>
                <V />
              </SceneCtx.Provider>
            </Enter>
            <Sequence from={i === 0 ? Math.round(LEAD * FPS) : 0} layout="none"><Captions text={s.text} seconds={durations[s.id] ?? 2} /></Sequence>
          </Sequence>
        );
      })}
      <div style={{ position: "absolute", top: 232, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: "ToonInter", fontWeight: 900, fontSize: 38, color: INK, background: "#fff", border: `6px solid ${INK}`, borderRadius: 40, padding: "6px 30px", boxShadow: `6px 8px 0 ${INK}` }}>{HANDLE}</div>
      </div>
    </AbsoluteFill>
  );
};

const calc: CalculateMetadataFunction<ToonProps> = ({ props }) => ({
  durationInFrames: sceneFrames(props.episode, props.durations).reduce((a, b) => a + b, 0),
});

const sample: ToonProps = {
  platform: "tiktok",
  durations: { a: 2 },
  episode: { id: "sample", title: "Sample", scenes: [{ id: "a", text: "Hello there.", visual: { type: "hook" } }] },
};

export const ToonComposition = () => (
  <Composition id="Toon" component={Toon} defaultProps={sample} calculateMetadata={calc} durationInFrames={60} fps={FPS} width={W} height={1920} />
);
