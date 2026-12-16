import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

/*
 * Data-driven Money Decoded short. Every video is one episode JSON (episodes/<id>/episode.json)
 * rendered by tools/make_episode.py; no code changes per video.
 * Each scene: { id, text (captions), say? (voice), visual: { type, ... } }
 * Visual types: price, stamp, split, counter, donut, grid, rows, list, compare, loop.
 */

const anton = "Anton";
const inter = "Inter";
loadFont({ family: anton, url: staticFile("fonts/Anton.ttf") });
loadFont({ family: inter, url: staticFile("fonts/Inter.ttf"), weight: "100 900" });

const FPS = 30;
const PAD = 0.5;
const HANDLE = "@moneydecoded";
export const GREEN = "#2EE59D";
export const RED = "#FF5A5F";
export const NAVY = "#07142B";
export const GOLD = "#FFD166";
const COLORS: Record<string, string> = { green: GREEN, red: RED, gold: GOLD, white: "white" };
const col = (c?: string, d = GREEN) => (c ? COLORS[c] ?? c : d);

type PlatformName = "tiktok" | "youtube";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Visual = { type: string; [k: string]: any };
export type Scene = { id: string; text: string; say?: string; visual: Visual };
export type Episode = { id: string; title: string; scenes: Scene[] };
export type ExplainerProps = { platform: PlatformName; episode: Episode; durations: Record<string, number> };

const Ctx = React.createContext<{ platform: PlatformName; seconds: number; frozen: boolean }>({ platform: "tiktok", seconds: 3, frozen: false });
const useF = () => {
  const f = useCurrentFrame();
  return React.useContext(Ctx).frozen ? 10_000 : f;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const springy = Easing.bezier(0.34, 1.56, 0.64, 1);
const pop = (f: number, s: number) => interpolate(f, [s, s + 12], [0, 1], { ...clamp, easing: springy });
const fade = (f: number, s: number) => interpolate(f, [s, s + 10], [0, 1], clamp);
const ramp = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { ...clamp, easing: e });

const sceneFrames = (ep: Episode, d: Record<string, number>) =>
  ep.scenes.map((s, i) => Math.ceil(((d[s.id] ?? 2) + (i === ep.scenes.length - 1 ? 0.05 : PAD)) * FPS));

/* ---------- building blocks ---------- */
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const off = (f * 0.8) % 90;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #12305C 0%, ${NAVY} 75%)` }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)", backgroundSize: "90px 90px", backgroundPosition: `${off}px ${off}px` }} />
    </AbsoluteFill>
  );
};

const Captions: React.FC<{ text: string; seconds: number }> = ({ text, seconds }) => {
  const frame = useCurrentFrame();
  const words = text.split(" ");
  const weights = words.map((w) => w.length + 2 + (/[.,?!]$/.test(w) ? 6 : 0));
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
          <span key={i} style={{ display: "inline-block", margin: "0 12px", fontSize: 84, fontWeight: 900, textTransform: "uppercase", color: i === cur ? GREEN : "white", opacity: shown ? 1 : 0.3, scale: shown ? interpolate(frame, [starts[i], starts[i] + 6], [0.7, 1], { ...clamp, easing: springy }) : 0.85, textShadow: "0 6px 0 #000, 0 0 30px rgba(0,0,0,0.9)" }}>{w}</span>
        );
      })}
    </div>
  );
};

const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 240, color = GREEN, style }) => (
  <div style={{ fontFamily: anton, fontSize: size, color, lineHeight: 1, textShadow: "0 12px 0 rgba(0,0,0,0.6)", ...style }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = "white", style }) => (
  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color, letterSpacing: 3, textTransform: "uppercase", textAlign: "center", ...style }}>{children}</div>
);
const Emoji: React.FC<{ e?: string; size?: number; style?: React.CSSProperties }> = ({ e, size = 220, style }) =>
  e ? <div style={{ fontSize: size, lineHeight: 1.1, fontFamily: "Noto Color Emoji", ...style }}>{e}</div> : null;
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 440, paddingBottom: 620 }}>
    <div style={{ scale: 0.8, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>{children}</div>
  </AbsoluteFill>
);
const num = (v: number, decimals = 0) => v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/* ---------- visuals ---------- */
// Opening/price card: emoji, a big number, then an optional second number. Fully visible at frame 0 (loop-safe).
const Price: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const { seconds } = React.useContext(Ctx);
  const s2 = (v.secondAt ?? 0.45) * seconds * FPS;
  return (
    <Stage>
      <div style={{ display: "flex", alignItems: "center", gap: 30, scale: interpolate(f, [0, 8], [1.08, 1], { ...clamp, easing: ease }) }}>
        <Emoji e={v.emoji} size={200} />
        <Big size={230} color={col(v.color)}>{v.value}</Big>
      </div>
      {v.label && <Label style={{ marginTop: 10 }}>{v.label}</Label>}
      {v.value2 && (
        <div style={{ marginTop: 90, opacity: fade(f, s2), scale: pop(f, s2) }}>
          <Big size={String(v.value2).length > 7 ? 140 : 200} color={col(v.color2, RED)} style={{ whiteSpace: "nowrap" }}>{v.value2}</Big>
          <Label style={{ marginTop: 10 }}>{v.label2}</Label>
        </div>
      )}
    </Stage>
  );
};

// Big statement, one or two lines, second line in color.
const Stamp: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const lines: string[] = v.lines ?? [];
  return (
    <Stage>
      <Emoji e={v.emoji} size={200} style={{ scale: pop(f, 0), marginBottom: 30 }} />
      {lines.map((l, i) => (
        <Big key={i} size={v.size ?? 170} color={i === lines.length - 1 && lines.length > 1 ? col(v.color, GOLD) : "white"} style={{ scale: pop(f, 3 + i * 8) }}>{l}</Big>
      ))}
    </Stage>
  );
};

// One dollar split into parts: horizontal stacked bar + legend.
const Split: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const { seconds } = React.useContext(Ctx);
  const parts: { label: string; value: number; display?: string; color?: string }[] = v.parts ?? [];
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  const grow = ramp(f, 8, Math.min(seconds * 0.55, 3) * FPS);
  return (
    <Stage>
      <Emoji e={v.emoji} size={170} style={{ scale: pop(f, 0) }} />
      <Label color={GOLD} style={{ marginTop: 10, opacity: fade(f, 0) }}>{v.title}</Label>
      <div style={{ display: "flex", width: 900, height: 170, borderRadius: 28, overflow: "hidden", marginTop: 40, background: "rgba(255,255,255,0.1)" }}>
        {parts.map((p, i) => (
          <div key={i} style={{ width: `${(p.value / total) * 100 * grow}%`, background: col(p.color, i ? GREEN : RED), display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Big size={90} color={NAVY} style={{ textShadow: "none", opacity: grow > 0.9 ? 1 : 0 }}>{p.display ?? `${p.value}`}</Big>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start", width: 900 }}>
        {parts.map((p, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, opacity: fade(f, (0.5 + i * 0.35) * seconds * FPS * 0.6) }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: col(p.color, i ? GREEN : RED) }} />
            <Label style={{ textAlign: "left", fontSize: 46 }}>{p.display} <span style={{ opacity: 0.85 }}>{p.label}</span></Label>
          </div>
        ))}
      </div>
    </Stage>
  );
};

// Animated number counting up.
const Counter: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const { seconds } = React.useContext(Ctx);
  const t = ramp(f, 6, Math.min(seconds * 0.7, 3) * FPS, Easing.out(Easing.cubic));
  return (
    <Stage>
      <Emoji e={v.emoji} size={220} style={{ scale: pop(f, 0) }} />
      <Big size={v.size ?? 250} color={col(v.color)} style={{ marginTop: 20 }}>{v.prefix ?? ""}{num(v.value * t, v.decimals ?? 0)}{v.suffix ?? ""}</Big>
      <Label style={{ marginTop: 16, opacity: fade(f, 10) }}>{v.label}</Label>
      {v.note && <Label color={GOLD} style={{ fontSize: 38, marginTop: 10, opacity: fade(f, 16) }}>{v.note}</Label>}
    </Stage>
  );
};

// Percentage donut.
const Donut: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const { seconds } = React.useContext(Ctx);
  const p = ramp(f, 6, Math.min(seconds * 0.7, 3) * FPS) * (v.percent / 100);
  const r = 280, c = 2 * Math.PI * r;
  return (
    <Stage>
      <Label color={GOLD} style={{ marginBottom: 30 }}>{v.title}</Label>
      <div style={{ position: "relative", width: 700, height: 700, scale: pop(f, 0) }}>
        <svg width={700} height={700} style={{ rotate: "-90deg" }}>
          <circle cx={350} cy={350} r={r} stroke="rgba(255,255,255,0.15)" strokeWidth={110} fill="none" />
          <circle cx={350} cy={350} r={r} stroke={col(v.color)} strokeWidth={110} fill="none" strokeDasharray={`${c * p} ${c}`} />
        </svg>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Big size={170} color={col(v.color)}>{Math.round(p * 100)}%</Big></AbsoluteFill>
      </div>
      <Label style={{ marginTop: 30 }}>{v.label}</Label>
    </Stage>
  );
};

// 10x10 grid of icons with N lit.
const Grid: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const { seconds } = React.useContext(Ctx);
  const lit = Math.round(ramp(f, 10, Math.min(seconds * 0.75, 3.5) * FPS, Easing.inOut(Easing.cubic)) * v.percent);
  return (
    <Stage>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 60px)", gap: 12 }}>
        {Array.from({ length: 100 }, (_, i) => (
          <div key={i} style={{ fontSize: 48, lineHeight: "60px", fontFamily: "Noto Color Emoji", scale: pop(f, i * 0.2), opacity: i < lit ? 1 : 0.2, filter: i < lit ? "none" : "grayscale(1)" }}>{v.emoji ?? "🧍"}</div>
        ))}
      </div>
      <Big size={190} color={col(v.color)} style={{ marginTop: 36 }}>{lit}{v.suffix ?? "%"}</Big>
      <Label>{v.label}</Label>
    </Stage>
  );
};

// Two or three bars compared side by side.
const Compare: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const { seconds } = React.useContext(Ctx);
  const items: { label: string; value: number; display: string; color?: string; emoji?: string }[] = v.items ?? [];
  const max = Math.max(...items.map((i) => i.value)) || 1;
  return (
    <Stage>
      {v.title && <Label color={GOLD} style={{ marginBottom: 30 }}>{v.title}</Label>}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 60, height: 720 }}>
        {items.map((it, i) => {
          const s = (i * 0.35 * seconds + 0.1) * FPS;
          const h = ramp(f, s, s + 24) * (it.value / max) * 520;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 250 }}>
              <Big size={84} color={col(it.color, i ? GREEN : RED)} style={{ opacity: fade(f, s + 14) }}>{it.display}</Big>
              <div style={{ width: 200, height: h, borderRadius: "24px 24px 0 0", background: col(it.color, i ? GREEN : RED), marginTop: 16 }} />
              <Emoji e={it.emoji} size={80} style={{ marginTop: 14 }} />
              <Label style={{ fontSize: 38, marginTop: 8 }}>{it.label}</Label>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

// Bullet list appearing one by one.
const List: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const { seconds } = React.useContext(Ctx);
  const items: string[] = v.items ?? [];
  return (
    <Stage>
      {v.title && <Label color={GOLD} style={{ marginBottom: 30 }}>{v.title}</Label>}
      {items.map((t, i) => {
        const s = (i / Math.max(1, items.length)) * seconds * 0.8 * FPS;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, width: 880, padding: "24px 36px", boxSizing: "border-box", borderRadius: 26, background: "rgba(255,255,255,0.07)", marginBottom: 22, opacity: fade(f, s), translate: `${interpolate(f, [s, s + 14], [-120, 0], { ...clamp, easing: ease })}px 0px` }}>
            <Big size={70} color={GREEN}>{v.numbered === false ? "•" : i + 1}</Big>
            <Label style={{ textAlign: "left", fontSize: 50 }}>{t}</Label>
          </div>
        );
      })}
    </Stage>
  );
};

// Formula rows + follow/subscribe call to action (use for the payoff scene).
const Rows: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const { seconds, platform } = React.useContext(Ctx);
  const rows: { left: string; right: string; color?: string }[] = v.rows ?? [];
  const cta = v.cta !== false;
  return (
    <Stage>
      {rows.map((r, i) => {
        const s = (i / (rows.length + (cta ? 1 : 0))) * seconds * FPS;
        const c = col(r.color, i === rows.length - 1 ? GREEN : "white");
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 30, width: 900, padding: "26px 40px", boxSizing: "border-box", borderRadius: 30, background: "rgba(255,255,255,0.07)", border: `5px solid ${c}`, marginBottom: 26, opacity: fade(f, s), translate: `${interpolate(f, [s, s + 14], [-120, 0], { ...clamp, easing: ease })}px 0px` }}>
            <Label style={{ fontSize: 48, textAlign: "left" }}>{r.left}</Label>
            <Big size={r.right.length > 11 ? 66 : 80} color={c} style={{ textAlign: "right", whiteSpace: "nowrap" }}>{r.right}</Big>
          </div>
        );
      })}
      {cta && (
        <div style={{ marginTop: 44, scale: pop(f, Math.max(0, seconds - 1.2) * FPS) }}>
          <Big size={140} color="white">{platform === "youtube" ? "SUBSCRIBE" : "FOLLOW"}</Big>
          <Label color={GREEN}>{HANDLE}</Label>
        </div>
      )}
    </Stage>
  );
};

const VISUALS: Record<string, React.FC<{ v: Visual }>> = { price: Price, stamp: Stamp, split: Split, counter: Counter, donut: Donut, grid: Grid, compare: Compare, list: List, rows: Rows };

const Title: React.FC<{ title: string }> = ({ title }) => (
  // *words* in the title are highlighted
  <div style={{ position: "absolute", top: 200, left: 100, right: 140, textAlign: "center", fontFamily: anton, fontSize: 80, lineHeight: 1.05, color: "white", textShadow: "0 8px 0 #000", textTransform: "uppercase" }}>
    {title.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith("*") ? <span key={i} style={{ color: GREEN }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}
  </div>
);

export const Explainer: React.FC<ExplainerProps> = ({ platform, episode, durations }) => {
  const frames = sceneFrames(episode, durations);
  const starts = frames.map((_, i) => frames.slice(0, i).reduce((a, b) => a + b, 0));
  const base = `episodes/${episode.id}`;
  const DUCK = 0.075, OPEN = 0.22;
  const musicVolume = (f: number) => {
    const i = Math.max(0, starts.findIndex((s, k) => f >= s && f < s + frames[k]));
    const voiceEnd = starts[i] + Math.ceil((durations[episode.scenes[i].id] ?? 2) * FPS);
    const sceneEnd = starts[i] + frames[i];
    if (i === episode.scenes.length - 1) return interpolate(f, [voiceEnd, sceneEnd], [DUCK, OPEN], clamp);
    return interpolate(f, [voiceEnd, voiceEnd + 4, sceneEnd - 3, sceneEnd], [DUCK, OPEN, OPEN, DUCK], clamp);
  };
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY }}>
      <Background />
      <Audio src={staticFile(`${base}/music.wav`)} volume={musicVolume} />
      {starts.slice(1).map((s, i) => (
        <Sequence key={`w${i}`} name="whoosh" from={Math.max(0, s - 7)} durationInFrames={15} layout="none">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />
        </Sequence>
      ))}
      {episode.scenes.map((s, i) => {
        const isLoop = s.visual.type === "loop";
        const shown = isLoop ? episode.scenes[0] : s;
        const V = VISUALS[shown.visual.type] ?? Stamp;
        const seconds = durations[shown.id] ?? 2;
        return (
          <Sequence key={s.id} name={s.id} from={starts[i]} durationInFrames={frames[i]}>
            <Audio src={staticFile(`${base}/vo/${s.id}.wav`)} />
            <Ctx.Provider value={{ platform, seconds, frozen: isLoop }}>
              <V v={shown.visual} />
            </Ctx.Provider>
            <Captions text={s.text} seconds={durations[s.id] ?? 2} />
          </Sequence>
        );
      })}
      <Title title={episode.title} />
      <div style={{ position: "absolute", top: 380, left: 100, right: 140, textAlign: "center", fontFamily: inter, fontWeight: 800, fontSize: 36, letterSpacing: 2, color: "rgba(255,255,255,0.55)" }}>{HANDLE}</div>
    </AbsoluteFill>
  );
};

const calc: CalculateMetadataFunction<ExplainerProps> = ({ props }) => ({
  durationInFrames: sceneFrames(props.episode, props.durations).reduce((a, b) => a + b, 0),
});

const sample: ExplainerProps = {
  platform: "tiktok",
  durations: { a: 2, b: 2 },
  episode: { id: "sample", title: "Sample *title*", scenes: [{ id: "a", text: "Hello there.", visual: { type: "price", value: "$10", label: "sample" } }, { id: "b", text: "Bye.", visual: { type: "rows", rows: [{ left: "A", right: "B" }] } }] },
};

export const ExplainerComposition = () => (
  <Composition id="Explainer" component={Explainer} defaultProps={sample} calculateMetadata={calc} durationInFrames={120} fps={FPS} width={1080} height={1920} />
);
