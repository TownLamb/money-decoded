import React from "react";
import { AbsoluteFill, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import script from "./money-script.json";
import durations from "./money-durations.json";

const anton = "Anton";
const inter = "Inter";
loadFont({ family: anton, url: staticFile("fonts/Anton.ttf") });
loadFont({ family: inter, url: staticFile("fonts/Inter.ttf"), weight: "100 900" });

const FPS = 30;
const PAD = 0.5; // pause after each line before the next scene
// animation timings were authored for these scene lengths; stretch them to the real voiceover
const AUTHORED: Record<string, number> = { m1: 12.48, m2: 9.69, m3: 7.32, m4: 6.4, m5: 6.95, m6: 11.09 };
const Speed = React.createContext(1);
type PlatformName = "tiktok" | "youtube";
const Platform = React.createContext<PlatformName>("tiktok");
const HANDLE = "@moneydecoded305";
const useF = () => useCurrentFrame() * React.useContext(Speed);
const GREEN = "#2EE59D";
const RED = "#FF5A5F";
const NAVY = "#07142B";
const GOLD = "#FFD166";

type Scene = { id: string; text: string; say?: string };
const scenes = script as Scene[];
const durs = durations as Record<string, number>;
const sceneFrames = scenes.map((s) => Math.ceil((durs[s.id] + PAD) * FPS));
const total = sceneFrames.reduce((a, b) => a + b, 0);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const springy = Easing.bezier(0.34, 1.56, 0.64, 1);
const pop = (f: number, s: number) => interpolate(f, [s, s + 12], [0, 1], { ...clamp, easing: springy });
const fade = (f: number, s: number) => interpolate(f, [s, s + 10], [0, 1], clamp);
const sec = (f: number, a: number, b: number, from: number, to: number, e = ease) =>
  interpolate(f, [a * FPS, b * FPS], [from, to], { ...clamp, easing: e });

/* ---------- background: moving graph paper ---------- */
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const off = (f * 0.8) % 90;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #12305C 0%, ${NAVY} 75%)` }}>
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)",
          backgroundSize: "90px 90px",
          backgroundPosition: `${off}px ${off}px`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------- captions ---------- */
const Captions: React.FC<{ text: string; seconds: number }> = ({ text, seconds }) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const weights = words.map((w) => w.length + 2 + (/[.,?]$/.test(w) ? 6 : 0));
  const sum = weights.reduce((a, b) => a + b, 0);
  const starts: number[] = [];
  let acc = 0;
  for (const wt of weights) { starts.push((acc / sum) * seconds * FPS); acc += wt; }
  let cur = 0;
  starts.forEach((s, i) => { if (frame >= s) cur = i; });
  const cs = Math.floor(cur / 3) * 3;
  return (
    <div style={{ position: "absolute", bottom: 480, left: 100, right: 140, textAlign: "center", fontFamily: inter }}>
      {words.slice(cs, cs + 3).map((w, j) => {
        const i = cs + j;
        const shown = frame >= starts[i];
        return (
          <span key={i} style={{
            display: "inline-block", margin: "0 12px", fontSize: 84, fontWeight: 900, textTransform: "uppercase",
            color: i === cur ? GREEN : "white", opacity: shown ? 1 : 0.3,
            scale: shown ? interpolate(frame, [starts[i], starts[i] + 6], [0.7, 1], { ...clamp, easing: springy }) : 0.85,
            textShadow: "0 6px 0 #000, 0 0 30px rgba(0,0,0,0.9)",
          }}>{w}</span>
        );
      })}
    </div>
  );
};

/* ---------- shared bits ---------- */
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 240, color = GREEN, style }) => (
  <div style={{ fontFamily: anton, fontSize: size, color, lineHeight: 1, textShadow: "0 12px 0 rgba(0,0,0,0.6)", ...style }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = "white", style }) => (
  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color, letterSpacing: 4, textTransform: "uppercase", ...style }}>{children}</div>
);
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 440, paddingBottom: 620 }}>
    <div style={{ scale: 0.8 }}>{children}</div>
  </AbsoluteFill>
);

const HotDog: React.FC<{ size?: number }> = ({ size = 300 }) => (
  <svg width={size} height={size * 0.55} viewBox="0 0 300 165">
    <rect x={10} y={55} width={280} height={95} rx={47} fill="#E8A25A" stroke="#000" strokeWidth={6} />
    <rect x={0} y={40} width={300} height={56} rx={28} fill="#C2452D" stroke="#000" strokeWidth={6} />
    <path d="M30 68 Q 60 52 90 68 T 150 68 T 210 68 T 270 68" stroke={GOLD} strokeWidth={10} fill="none" strokeLinecap="round" />
  </svg>
);

/* ---------- scenes ---------- */
// 1: flat $1.50 vs inflation
const M1: React.FC = () => {
  const f = useF();
  const t = sec(f, 4.2, 8.5, 0, 1, Easing.inOut(Easing.cubic));
  const W = 860, H = 420;
  const N = 40;
  const pts = (fn: (x: number) => number) =>
    Array.from({ length: N + 1 }, (_, i) => i / N).filter((x) => x <= t + 0.0001)
      .map((x) => `${x * W},${H - fn(x) * H}`).join(" ");
  const inflation = (x: number) => (1.5 * Math.pow(3.0, x) - 1.5) / 3.6 + 0.2; // 1.50 -> 4.50 scaled
  const flat = () => 0.2;
  return (
    <Stage>
      <div style={{ textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30, scale: pop(f, 0) }}>
          <HotDog size={260} />
          <Big size={200}>$1.50</Big>
        </div>
        <Label style={{ opacity: fade(f, 20), marginTop: 10 }}>since <span style={{ color: GOLD }}>1985</span></Label>
        <svg width={W + 40} height={H + 40} style={{ marginTop: 130, opacity: fade(f, 4 * FPS), overflow: "visible" }}>
          <g transform="translate(20,20)">
            <line x1={0} y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.4)" strokeWidth={4} />
            <polyline points={pts(inflation)} fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={pts(flat)} fill="none" stroke={GREEN} strokeWidth={12} strokeLinecap="round" />
            <text x={W - 40} y={H - inflation(1) * H + 20} textAnchor="end" fill={RED} fontFamily={anton} fontSize={90} opacity={sec(f, 8.3, 8.8, 0, 1)}>~$4.50</text>
            <text x={0} y={H + 56} fill="rgba(255,255,255,0.7)" fontFamily={inter} fontWeight={800} fontSize={34}>1985</text>
            <text x={W} y={H + 56} textAnchor="end" fill="rgba(255,255,255,0.7)" fontFamily={inter} fontWeight={800} fontSize={34} opacity={t > 0.95 ? 1 : 0}>2026</text>
            <text x={0} y={H + 0} dy={-30} fill={GREEN} fontFamily={inter} fontWeight={800} fontSize={36} opacity={t > 0.3 ? 1 : 0}>COSTCO PRICE</text>
            <text x={W * 0.25} y={H - inflation(0.5) * H - 30} fill={RED} fontFamily={inter} fontWeight={800} fontSize={36} opacity={t > 0.6 ? 1 : 0}>WITH INFLATION</text>
          </g>
        </svg>
      </div>
    </Stage>
  );
};

// 2: 245 million hot dogs
const M2: React.FC = () => {
  const f = useF();
  const n = Math.round(sec(f, 5.2, 8.5, 0, 245, Easing.out(Easing.cubic)));
  const cols = 6, rows = 6;
  return (
    <Stage>
      <div style={{ textAlign: "center" }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 140px)`, gap: 18, justifyContent: "center" }}>
          {Array.from({ length: cols * rows }, (_, i) => (
            <div key={i} style={{ scale: pop(f, 4.8 * FPS + i * 1.2), opacity: 0.95 }}><HotDog size={140} /></div>
          ))}
        </div>
        <Big size={190} style={{ marginTop: 40, opacity: fade(f, 5 * FPS) }}>{n}M</Big>
        <Label style={{ opacity: fade(f, 5.5 * FPS) }}>combos sold in 2025</Label>
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 440, paddingBottom: 620, opacity: interpolate(f, [0, 8, 4.4 * FPS, 4.8 * FPS], [0, 1, 1, 0], clamp) }}>
        <Big size={150} color="white" style={{ textAlign: "center", scale: pop(f, 0) }}>NOT THE<br /><span style={{ color: GOLD }}>BUSINESS</span></Big>
      </AbsoluteFill>
    </Stage>
  );
};

// 3: membership card + $5.9B
const M3: React.FC = () => {
  const f = useF();
  const b = sec(f, 3.2, 5.5, 0, 5.9, Easing.out(Easing.cubic));
  return (
    <Stage>
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{
          width: 760, height: 460, borderRadius: 40, background: "linear-gradient(135deg,#F4F7FB,#C9D6E8)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
          rotate: `${sec(f, 0, 1, -18, -4)}deg`, translate: `0px ${sec(f, 0, 1, 300, 0)}px`, opacity: fade(f, 0), padding: 50, boxSizing: "border-box", textAlign: "left", position: "relative",
        }}>
          <div style={{ fontFamily: anton, fontSize: 80, color: NAVY }}>MEMBER</div>
          <div style={{ width: 130, height: 95, borderRadius: 16, background: GOLD, marginTop: 30 }} />
          <div style={{ position: "absolute", bottom: 50, left: 50, fontFamily: inter, fontWeight: 800, fontSize: 40, color: NAVY, letterSpacing: 6 }}>0000 1985 0150</div>
          <div style={{ position: "absolute", top: 50, right: 50, fontFamily: anton, fontSize: 90, color: GREEN, textShadow: "0 4px 0 #0005" }}>$65/yr</div>
        </div>
        <Big size={230} style={{ marginTop: 70, opacity: fade(f, 3 * FPS) }}>${b.toFixed(1)}B</Big>
        <Label style={{ opacity: fade(f, 3.5 * FPS) }}>in membership fees</Label>
      </div>
    </Stage>
  );
};

// 4: half of operating profit (donut)
const M4: React.FC = () => {
  const f = useF();
  const p = sec(f, 0.5, 3, 0, 0.506);
  const r = 280, c = 2 * Math.PI * r;
  return (
    <Stage>
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Label color={GOLD} style={{ marginBottom: 30, opacity: fade(f, 0) }}>Costco operating profit</Label>
        <div style={{ position: "relative", width: 700, height: 700, scale: pop(f, 0) }}>
          <svg width={700} height={700} style={{ rotate: "-90deg" }}>
            <circle cx={350} cy={350} r={r} stroke="rgba(255,255,255,0.15)" strokeWidth={110} fill="none" />
            <circle cx={350} cy={350} r={r} stroke={GREEN} strokeWidth={110} fill="none" strokeDasharray={`${c * p} ${c}`} />
          </svg>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <Big size={170}>{Math.round(p * 100)}%</Big>
          </AbsoluteFill>
        </div>
        <Label style={{ marginTop: 30, opacity: fade(f, 2.5 * FPS) }}>from <span style={{ color: GREEN }}>membership fees</span></Label>
      </div>
    </Stage>
  );
};

// 5: 92.3% renew — 10x10 grid of people
const M5: React.FC = () => {
  const f = useF();
  const lit = Math.round(sec(f, 1.2, 4.5, 0, 92, Easing.inOut(Easing.cubic)));
  return (
    <Stage>
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 52px)", gap: 10 }}>
          {Array.from({ length: 100 }, (_, i) => (
            <svg key={i} width={52} height={52} viewBox="0 0 66 66" style={{ scale: pop(f, i * 0.25) }}>
              <circle cx={33} cy={18} r={14} fill={i < lit ? GREEN : "rgba(255,255,255,0.18)"} />
              <rect x={11} y={36} width={44} height={28} rx={14} fill={i < lit ? GREEN : "rgba(255,255,255,0.18)"} />
            </svg>
          ))}
        </div>
        <Big size={190} style={{ marginTop: 36 }}>{lit >= 92 ? "92.3" : lit}%</Big>
        <Label>renew <span style={{ color: GOLD }}>(US & Canada)</span></Label>
      </div>
    </Stage>
  );
};

// 6: the formula + follow
const M6: React.FC = () => {
  const f = useF();
  const row = (s: number, a: React.ReactNode, b: React.ReactNode, color: string) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: 880, padding: "28px 44px", boxSizing: "border-box", borderRadius: 30, background: "rgba(255,255,255,0.07)", border: `5px solid ${color}`, marginBottom: 28, opacity: fade(f, s), translate: `${interpolate(f, [s, s + 14], [-120, 0], { ...clamp, easing: ease })}px 0px` }}>
      <Label style={{ fontSize: 50 }}>{a}</Label>
      <Big size={90} color={color}>{b}</Big>
    </div>
  );
  return (
    <Stage>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        {row(0, "Groceries & TVs", "≈ COST", "white")}
        {row(2.5 * FPS, "Hot dog", "LOYALTY", GOLD)}
        {row(4.3 * FPS, "Your card", "PROFIT", GREEN)}
        <div style={{ marginTop: 50, textAlign: "center", scale: pop(f, 7.2 * FPS) }}>
          <Big size={140} color="white">{React.useContext(Platform) === "youtube" ? "SUBSCRIBE" : "FOLLOW"}</Big>
          <Label color={GREEN}>{HANDLE}</Label>
        </div>
      </div>
    </Stage>
  );
};

const HEROES = [M1, M2, M3, M4, M5, M6];

/* ---------- music + sound effects ---------- */
const starts = sceneFrames.map((_, i) => sceneFrames.slice(0, i).reduce((a, b) => a + b, 0));
const DUCK = 0.075; // music level under the voice
const OPEN = 0.22; // music level in the pauses between scenes
const musicVolume = (f: number) => {
  const i = Math.max(0, starts.findIndex((s, k) => f >= s && f < s + sceneFrames[k]));
  const voiceEnd = starts[i] + Math.ceil(durs[scenes[i].id] * FPS);
  const sceneEnd = starts[i] + sceneFrames[i];
  if (i === scenes.length - 1) return interpolate(f, [voiceEnd, sceneEnd], [DUCK, OPEN], clamp);
  return interpolate(f, [voiceEnd, voiceEnd + 4, sceneEnd - 3, sceneEnd], [DUCK, OPEN, OPEN, DUCK], clamp);
};

const Soundtrack: React.FC = () => (
  <>
    <Audio src={staticFile("music/music.wav")} volume={musicVolume} />
    {starts.slice(1).map((s, i) => (
      <Sequence key={`w${i}`} name="whoosh" from={Math.max(0, s - 7)} durationInFrames={15} layout="none">
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />
      </Sequence>
    ))}
  </>
);

export const MoneyShort: React.FC<{ platform: PlatformName }> = ({ platform }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  let from = 0;
  return (
    <Platform.Provider value={platform}>
    <AbsoluteFill style={{ backgroundColor: NAVY }}>
      <Background />
      <Soundtrack />
      {scenes.map((s, i) => {
        const Hero = HEROES[i];
        const start = from;
        from += sceneFrames[i];
        return (
          <Sequence key={s.id} name={s.id} from={start} durationInFrames={sceneFrames[i]}>
            <Audio src={staticFile(`vo/${s.id}.wav`)} />
            <Speed.Provider value={AUTHORED[s.id] / durs[s.id]}>
              <Hero />
            </Speed.Provider>
            <Captions text={s.text} seconds={durs[s.id]} />
          </Sequence>
        );
      })}
      <div style={{ position: "absolute", top: 200, left: 100, right: 140, textAlign: "center", fontFamily: anton, fontSize: 80, lineHeight: 1.05, color: "white", textShadow: "0 8px 0 #000" }}>
        HOW COSTCO PROFITS ON A <span style={{ color: GREEN }}>$1.50</span> HOT DOG
      </div>
      <div style={{ position: "absolute", top: 380, left: 100, right: 140, textAlign: "center", fontFamily: inter, fontWeight: 800, fontSize: 36, letterSpacing: 2, color: "rgba(255,255,255,0.55)" }}>{HANDLE}</div>
      <div style={{ position: "absolute", bottom: 0, left: 0, height: 14, width: `${(frame / durationInFrames) * 100}%`, background: GREEN }} />
    </AbsoluteFill>
    </Platform.Provider>
  );
};

export const MoneyComposition = () => (
  <>
    <Composition id="CostcoShort-TikTok" component={MoneyShort} defaultProps={{ platform: "tiktok" as PlatformName }} durationInFrames={total} fps={FPS} width={1080} height={1920} />
    <Composition id="CostcoShort-YouTube" component={MoneyShort} defaultProps={{ platform: "youtube" as PlatformName }} durationInFrames={total} fps={FPS} width={1080} height={1920} />
    <Composition id="Cover" component={Cover} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Logo" component={Logo} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={FPS} width={2560} height={1440} />
  </>
);

/* ---------- branding stills ---------- */
const LogoMark: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: `radial-gradient(circle at 50% 35%, #12305C, ${NAVY})`, border: `${size * 0.035}px solid ${GREEN}`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", boxSizing: "border-box" }}>
    <div style={{ fontFamily: anton, fontSize: size * 0.5, color: GREEN, lineHeight: 1 }}><span style={{ color: "white" }}>{"{"}</span>$<span style={{ color: "white" }}>{"}"}</span></div>
  </div>
);

export const Logo: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: NAVY }}>
    <LogoMark size={800} />
  </AbsoluteFill>
);

export const Banner: React.FC = () => (
  <AbsoluteFill>
    <Background />
    {/* YouTube shows only the centre 1546x423 on every device, so everything important sits there */}
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
        <LogoMark size={330} />
        <div>
          <div style={{ fontFamily: anton, fontSize: 150, color: "white", lineHeight: 1 }}>MONEY <span style={{ color: GREEN }}>DECODED</span></div>
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "white", opacity: 0.8, marginTop: 16 }}>Money, made simple. New video every day.</div>
        </div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 200, paddingBottom: 500, textAlign: "center" }}>
      <HotDog size={520} />
      <Big size={330} style={{ marginTop: 20 }}>$1.50</Big>
      <div style={{ fontFamily: anton, fontSize: 130, color: "white", lineHeight: 1.05, marginTop: 30, textShadow: "0 10px 0 #000" }}>
        HOW DOES COSTCO <span style={{ color: GOLD }}>PROFIT?</span>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
