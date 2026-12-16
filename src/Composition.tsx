import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import script from "./script.json";
import durations from "./durations.json";

const anton = "Anton";
const inter = "Inter";
loadFont({ family: anton, url: staticFile("fonts/Anton.ttf") });
loadFont({ family: inter, url: staticFile("fonts/Inter.ttf"), weight: "100 900" });

const FPS = 30;
const PAD = 0.35; // seconds of breathing room after each line
const HONEY = "#FFB627";
const DEEP = "#1A0F05";

type Scene = { id: string; text: string };
const scenes = script as Scene[];
const durs = durations as Record<string, number>;
const sceneFrames = scenes.map((s) => Math.ceil((durs[s.id] + PAD) * FPS));
const total = sceneFrames.reduce((a, b) => a + b, 0);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (frame: number, start: number) =>
  interpolate(frame, [start, start + 12], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });

/* ---------- background: drifting honeycomb + glow ---------- */
const Hex: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) => {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`;
  }).join(" ");
  return <polygon points={pts} fill="none" stroke={HONEY} strokeOpacity={o} strokeWidth={3} />;
};

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const r = 70;
  const w = Math.sqrt(3) * r;
  const shift = (frame * 0.6) % (r * 3);
  const hexes = [];
  for (let row = -2; row < 22; row++) {
    for (let col = -1; col < 9; col++) {
      const x = col * w + (row % 2 ? w / 2 : 0);
      const y = row * r * 1.5 + shift;
      const o = 0.05 + 0.07 * Math.max(0, Math.sin(frame / 25 + col * 0.7 + row * 0.4));
      hexes.push(<Hex key={`${row}-${col}`} x={x} y={y} r={r - 4} o={o} />);
    }
  }
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, #4A2A08 0%, ${DEEP} 70%)` }}>
      <svg width={1080} height={1920}>{hexes}</svg>
    </AbsoluteFill>
  );
};

/* ---------- honey drip across the top ---------- */
const Drips: React.FC = () => {
  const frame = useCurrentFrame();
  const drips = [120, 330, 560, 790, 960];
  return (
    <svg width={1080} height={400} style={{ position: "absolute", top: 0 }}>
      <rect x={0} y={0} width={1080} height={46} fill={HONEY} />
      {drips.map((x, i) => {
        const len = 40 + 70 * (0.5 + 0.5 * Math.sin(frame / 40 + i * 1.9));
        return (
          <g key={i} fill={HONEY}>
            <rect x={x - 18} y={30} width={36} height={len} rx={18} />
            <circle cx={x} cy={30 + len} r={24} />
          </g>
        );
      })}
    </svg>
  );
};

/* ---------- word-by-word captions ---------- */
const Captions: React.FC<{ text: string; seconds: number }> = ({ text, seconds }) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  // weight each word by length, extra for punctuation pauses
  const weights = words.map((w) => w.length + 2 + (/[.,]$/.test(w) ? 5 : 0));
  const sum = weights.reduce((a, b) => a + b, 0);
  const starts: number[] = [];
  let acc = 0;
  for (const wt of weights) {
    starts.push((acc / sum) * seconds * FPS);
    acc += wt;
  }
  // show a sliding window of ~4 words (one "chunk")
  let current = 0;
  starts.forEach((s, i) => { if (frame >= s) current = i; });
  const chunkStart = Math.floor(current / 4) * 4;
  const chunk = words.slice(chunkStart, chunkStart + 4);
  return (
    <div style={{ position: "absolute", bottom: 330, left: 80, right: 80, textAlign: "center", fontFamily: inter }}>
      {chunk.map((w, j) => {
        const i = chunkStart + j;
        const shown = frame >= starts[i];
        const active = i === current;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              margin: "0 12px",
              fontSize: 78,
              fontWeight: 800,
              color: active ? HONEY : "white",
              opacity: shown ? 1 : 0.35,
              scale: shown ? interpolate(frame, [starts[i], starts[i] + 6], [0.6, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) }) : 0.6,
              textShadow: "0 6px 0 #000, 0 0 30px rgba(0,0,0,0.8)",
              textTransform: "uppercase",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- scene hero visuals ---------- */
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 260, color = HONEY }) => (
  <div style={{ fontFamily: anton, fontSize: size, color, lineHeight: 1, textShadow: "0 12px 0 #000" }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "white", letterSpacing: 6, marginTop: 24, textTransform: "uppercase" }}>{children}</div>
);
const Center: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 380 }}>{children}</AbsoluteFill>
);

const Jar: React.FC<{ lid: number; fill: number }> = ({ lid, fill }) => (
  <svg width={420} height={520} viewBox="0 0 420 520">
    <defs>
      <clipPath id="jar"><rect x={50} y={110} width={320} height={390} rx={60} /></clipPath>
    </defs>
    <rect x={50} y={110} width={320} height={390} rx={60} fill="rgba(255,255,255,0.08)" stroke="white" strokeWidth={8} />
    <rect clipPath="url(#jar)" x={50} y={500 - 390 * fill} width={320} height={390} fill={HONEY} />
    <rect x={80} y={150} width={30} height={200} rx={15} fill="white" opacity={0.35} />
    <rect x={70} y={110 - 80 * (1 - lid)} width={280} height={56} rx={14} fill="#8B4A0F" stroke="white" strokeWidth={6} />
  </svg>
);

const S1: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [10, 70], [0, 3000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <Center>
      <div style={{ scale: pop(f, 0), textAlign: "center" }}>
        <Jar lid={1} fill={interpolate(f, [0, 60], [0, 0.8], clamp)} />
        <Big size={200}>{n.toLocaleString("en-US")}+</Big>
        <Label>years old</Label>
      </div>
    </Center>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const pct = interpolate(f, [15, 60], [0, 17], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Center>
      <div style={{ textAlign: "center", scale: pop(f, 0) }}>
        <div style={{ fontFamily: inter, fontWeight: 800, color: HONEY, fontSize: 56, letterSpacing: 8 }}>REASON #1</div>
        <Big size={320}>{Math.round(pct)}%</Big>
        <Label>water</Label>
        <div style={{ width: 820, height: 60, borderRadius: 30, border: "6px solid white", marginTop: 50, overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: "#4FC3F7" }} />
        </div>
      </div>
    </Center>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [15, 70], [7, 3.9], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <Center>
      <div style={{ textAlign: "center", scale: pop(f, 0) }}>
        <div style={{ fontFamily: inter, fontWeight: 800, color: HONEY, fontSize: 56, letterSpacing: 8 }}>REASON #2</div>
        <Big size={280}>pH {x.toFixed(1)}</Big>
        <div style={{ position: "relative", width: 860, height: 60, marginTop: 50, borderRadius: 30, background: "linear-gradient(90deg,#E53935,#FB8C00,#FDD835,#43A047,#1E88E5,#5E35B1)" }}>
          <div style={{ position: "absolute", left: `${(x / 14) * 100}%`, top: -30, width: 16, height: 120, marginLeft: -8, background: "white", borderRadius: 8, boxShadow: "0 0 20px #000" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", width: 860, fontFamily: inter, fontWeight: 800, fontSize: 44, color: "white", marginTop: 20 }}>
          <span>ACID</span><span>BASE</span>
        </div>
      </div>
    </Center>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Center>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: inter, fontWeight: 800, color: HONEY, fontSize: 56, letterSpacing: 8, scale: pop(f, 0) }}>REASON #3</div>
        <div style={{ position: "relative", scale: pop(f, 6) }}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2 + f / 40;
            const d = interpolate(f, [10, 50], [0, 330], { ...clamp, easing: Easing.out(Easing.cubic) });
            return (
              <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 26, height: 26, borderRadius: 13, background: "#B3E5FC", translate: `${Math.cos(a) * d - 13}px ${Math.sin(a) * d * 0.6 - 13}px`, opacity: 0.85 }} />
            );
          })}
          <Big size={300}>H<span style={{ fontSize: 150 }}>2</span>O<span style={{ fontSize: 150 }}>2</span></Big>
        </div>
        <Label>built-in disinfectant</Label>
      </div>
    </Center>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Center>
      <div style={{ textAlign: "center", scale: pop(f, 0) }}>
        <Jar lid={interpolate(f, [5, 30], [0, 1], { ...clamp, easing: Easing.bounce })} fill={0.8} />
        <div style={{ marginTop: 30, scale: pop(f, 45) }}>
          <Big size={150} color="white">FOLLOW</Big>
          <Label>for more weird facts</Label>
        </div>
      </div>
    </Center>
  );
};

const HEROES = [S1, S2, S3, S4, S5];

/* ---------- full video ---------- */
export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: DEEP }}>
      <Background />
      {scenes.map((s, i) => {
        const Hero = HEROES[i];
        const start = from;
        from += sceneFrames[i];
        return (
          <Sequence key={s.id} name={s.id} from={start} durationInFrames={sceneFrames[i]}>
            <Audio src={staticFile(`vo/${s.id}.wav`)} />
            <Hero />
            <Captions text={s.text} seconds={durs[s.id]} />
          </Sequence>
        );
      })}
      <Drips />
      <div style={{ position: "absolute", top: 120, left: 80, right: 80, fontFamily: anton, fontSize: 88, color: "white", textAlign: "center", textShadow: "0 8px 0 #000" }}>
        WHY HONEY <span style={{ color: HONEY }}>NEVER</span> SPOILS
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, height: 14, width: `${(frame / durationInFrames) * 100}%`, background: HONEY }} />
    </AbsoluteFill>
  );
};

export const MyComposition = () => (
  <Composition id="HoneyShort" component={Short} durationInFrames={total} fps={FPS} width={1080} height={1920} />
);
