import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

/*
 * Data-driven Money Decoded short. Every video is one episode JSON (episodes/<id>/episode.json)
 * rendered by tools/make_episode.py; no code changes per video.
 * Episode: { id, title, theme, scenes: [{ id, text (captions), say? (voice), visual: { type, ... } }] }
 * Themes (look, fonts, captions, transitions): grid, paper, neon, chalk.
 * Visual types: price, stamp, split, counter, donut, grid, compare, list, rows, loop,
 *               chat, quiz, receipt, mythfact, bigtext, steps.
 */

loadFont({ family: "Anton", url: staticFile("fonts/Anton.ttf") });
loadFont({ family: "Inter", url: staticFile("fonts/Inter.ttf"), weight: "100 900" });
loadFont({ family: "Marker", url: staticFile("fonts/PermanentMarker-Regular.ttf") });
loadFont({ family: "Bebas", url: staticFile("fonts/BebasNeue-Regular.ttf") });
loadFont({ family: "Caveat", url: staticFile("fonts/Caveat-VF.ttf"), weight: "400 700" });

const FPS = 30;
const PAD = 0.5;
const HANDLE = "@moneydecoded305";
const EMOJI = "Noto Color Emoji";

/* ---------- themes ---------- */
type Theme = {
  name: string;
  bg: string; fg: string; accent: string; accent2: string; warn: string; muted: string;
  panel: string; panelBorder: string; onAccent: string;
  display: string; body: string; displayCase: "uppercase" | "none";
  shadow: string; captionMode: "pop" | "highlight" | "glow" | "chalk";
  enter: "cut" | "slide" | "zoom" | "wipe";
};
const THEMES: Record<string, Theme> = {
  grid: {
    name: "grid", bg: "#07142B", fg: "#FFFFFF", accent: "#2EE59D", accent2: "#FFD166", warn: "#FF5A5F", muted: "rgba(255,255,255,0.18)",
    panel: "rgba(255,255,255,0.07)", panelBorder: "rgba(255,255,255,0.25)", onAccent: "#07142B",
    display: "Anton", body: "Inter", displayCase: "uppercase", shadow: "0 12px 0 rgba(0,0,0,0.6)", captionMode: "pop", enter: "cut",
  },
  paper: {
    name: "paper", bg: "#FBF6EA", fg: "#1D1B18", accent: "#0F9D58", accent2: "#E8590C", warn: "#D62828", muted: "rgba(0,0,0,0.12)",
    panel: "#FFFFFF", panelBorder: "#1D1B18", onAccent: "#FFFFFF",
    display: "Marker", body: "Inter", displayCase: "none", shadow: "none", captionMode: "highlight", enter: "slide",
  },
  neon: {
    name: "neon", bg: "#05010D", fg: "#F5F3FF", accent: "#22D3EE", accent2: "#F472B6", warn: "#FB7185", muted: "rgba(255,255,255,0.12)",
    panel: "rgba(255,255,255,0.05)", panelBorder: "rgba(34,211,238,0.6)", onAccent: "#05010D",
    display: "Bebas", body: "Inter", displayCase: "uppercase", shadow: "0 0 24px rgba(34,211,238,0.55)", captionMode: "glow", enter: "zoom",
  },
  chalk: {
    name: "chalk", bg: "#1F3A2E", fg: "#F4F1E8", accent: "#FDE68A", accent2: "#93C5FD", warn: "#FCA5A5", muted: "rgba(255,255,255,0.15)",
    panel: "rgba(255,255,255,0.06)", panelBorder: "rgba(244,241,232,0.7)", onAccent: "#1F3A2E",
    display: "Caveat", body: "Inter", displayCase: "none", shadow: "0 2px 0 rgba(0,0,0,0.25)", captionMode: "chalk", enter: "wipe",
  },
};

type PlatformName = "tiktok" | "youtube";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Visual = { type: string; [k: string]: any };
export type Scene = { id: string; text: string; say?: string; visual: Visual };
export type Episode = { id: string; title: string; theme?: string; scenes: Scene[] };
export type ExplainerProps = { platform: PlatformName; episode: Episode; durations: Record<string, number> };

const ThemeCtx = React.createContext<Theme>(THEMES.grid);
const useT = () => React.useContext(ThemeCtx);
const Ctx = React.createContext<{ platform: PlatformName; seconds: number; frozen: boolean; first?: boolean }>({ platform: "tiktok", seconds: 3, frozen: false });
// The opening scene starts 14 frames "in", so the hook is fully drawn on frame 0 (thumbnail + seamless loop).
const useF = () => {
  const f = useCurrentFrame();
  const c = React.useContext(Ctx);
  return c.frozen ? 10_000 : f + (c.first ? 14 : 0);
};
const useCol = () => {
  const T = useT();
  return (c?: string, d?: string) => {
    const map: Record<string, string> = { green: T.accent, accent: T.accent, gold: T.accent2, accent2: T.accent2, red: T.warn, warn: T.warn, white: T.fg, fg: T.fg };
    if (!c) return d ?? T.accent;
    return map[c] ?? c;
  };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const springy = Easing.bezier(0.34, 1.56, 0.64, 1);
const pop = (f: number, s: number) => interpolate(f, [s, s + 12], [0, 1], { ...clamp, easing: springy });
const fade = (f: number, s: number) => interpolate(f, [s, s + 10], [0, 1], clamp);
const ramp = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { ...clamp, easing: e });

const sceneFrames = (ep: Episode, d: Record<string, number>) =>
  ep.scenes.map((s, i) => Math.ceil(((d[s.id] ?? 2) + (i === ep.scenes.length - 1 ? 0.05 : PAD)) * FPS));

/* ---------- backgrounds ---------- */
const Background: React.FC = () => {
  const f = useCurrentFrame();
  const T = useT();
  if (T.name === "paper") {
    return (
      <AbsoluteFill style={{ background: T.bg }}>
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(37,99,235,0.13) 2px, transparent 2px)", backgroundSize: "100% 72px", backgroundPosition: `0px ${(f * 0.3) % 72}px` }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 70, width: 3, background: "rgba(214,40,40,0.35)" }} />
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, transparent 55%, rgba(120,90,40,0.12) 100%)" }} />
      </AbsoluteFill>
    );
  }
  if (T.name === "neon") {
    const a = f / 90;
    return (
      <AbsoluteFill style={{ background: T.bg, overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 1100, height: 1100, borderRadius: "50%", left: -300 + Math.sin(a) * 120, top: 100 + Math.cos(a) * 160, background: "radial-gradient(circle, rgba(124,58,237,0.45), transparent 65%)" }} />
        <div style={{ position: "absolute", width: 1000, height: 1000, borderRadius: "50%", right: -350 + Math.cos(a * 1.3) * 140, bottom: 150 + Math.sin(a * 1.1) * 160, background: "radial-gradient(circle, rgba(34,211,238,0.30), transparent 65%)" }} />
        <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "100% 6px" }} />
      </AbsoluteFill>
    );
  }
  if (T.name === "chalk") {
    return (
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 40% 35%, #2C4E3E 0%, ${T.bg} 70%, #142a20 100%)` }}>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 70%, rgba(255,255,255,0.06), transparent 35%), radial-gradient(circle at 20% 80%, rgba(255,255,255,0.05), transparent 30%)" }} />
        <AbsoluteFill style={{ border: "28px solid #6B4A2B", boxShadow: "inset 0 0 40px rgba(0,0,0,0.5)" }} />
      </AbsoluteFill>
    );
  }
  const off = (f * 0.8) % 90;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #12305C 0%, ${T.bg} 75%)` }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)", backgroundSize: "90px 90px", backgroundPosition: `${off}px ${off}px` }} />
    </AbsoluteFill>
  );
};

/* ---------- captions (style differs per theme) ---------- */
const Captions: React.FC<{ text: string; seconds: number }> = ({ text, seconds }) => {
  const frame = useCurrentFrame();
  const T = useT();
  const words = text.split(" ");
  const weights = words.map((w) => w.length + 2 + (/[.,?!]$/.test(w) ? 6 : 0));
  const sum = weights.reduce((a, b) => a + b, 0);
  const starts: number[] = [];
  let acc = 0;
  for (const wt of weights) { starts.push((acc / sum) * seconds * FPS); acc += wt; }
  let cur = 0;
  starts.forEach((s, i) => { if (frame >= s) cur = i; });
  const per = T.captionMode === "glow" ? 1 : T.captionMode === "chalk" ? 2 : 3;
  const cs = Math.floor(cur / per) * per;
  const base: React.CSSProperties = { position: "absolute", bottom: 480, left: 100, right: 140, textAlign: "center" };
  return (
    <div style={base}>
      {words.slice(cs, cs + per).map((w, j) => {
        const i = cs + j;
        const shown = frame >= starts[i];
        const active = i === cur;
        const sc = shown ? interpolate(frame, [starts[i], starts[i] + 6], [0.7, 1], { ...clamp, easing: springy }) : 0.85;
        if (T.captionMode === "highlight") {
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 8px", padding: "2px 14px", fontFamily: T.body, fontSize: 76, fontWeight: 900, color: T.fg, opacity: shown ? 1 : 0.35, scale: sc, background: active ? "#FFE066" : "transparent", rotate: active ? "-1.5deg" : "0deg", borderRadius: 8 }}>{w}</span>
          );
        }
        if (T.captionMode === "glow") {
          return (
            <span key={i} style={{ display: "inline-block", fontFamily: "Bebas", fontSize: 150, letterSpacing: 4, color: "#FFFFFF", scale: sc, textShadow: `0 0 18px ${T.accent2}, 0 0 40px ${T.accent2}` }}>{w.toUpperCase()}</span>
          );
        }
        if (T.captionMode === "chalk") {
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 14px", fontFamily: "Caveat", fontWeight: 700, fontSize: 110, color: active ? T.accent : T.fg, opacity: shown ? 1 : 0.3, scale: sc, textShadow: "0 3px 0 rgba(0,0,0,0.35)" }}>{w}</span>
          );
        }
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 12px", fontFamily: T.body, fontSize: 84, fontWeight: 900, textTransform: "uppercase", color: active ? T.accent : T.fg, opacity: shown ? 1 : 0.3, scale: sc, textShadow: "0 6px 0 #000, 0 0 30px rgba(0,0,0,0.9)" }}>{w}</span>
        );
      })}
    </div>
  );
};

/* ---------- building blocks ---------- */
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 240, color, style }) => {
  const T = useT();
  const k = T.display === "Bebas" ? 1.15 : T.display === "Caveat" ? 1.2 : T.display === "Marker" ? 0.82 : 1;
  return <div style={{ fontFamily: T.display, fontWeight: T.display === "Caveat" ? 700 : 400, fontSize: size * k, color: color ?? T.accent, lineHeight: 1, textTransform: T.displayCase, textShadow: T.name === "neon" ? `0 0 22px ${color ?? T.accent}` : T.shadow, ...style }}>{children}</div>;
};
const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color, style }) => {
  const T = useT();
  return <div style={{ fontFamily: T.body, fontWeight: 800, fontSize: 48, color: color ?? T.fg, letterSpacing: T.name === "paper" ? 1 : 3, textTransform: "uppercase", textAlign: "center", ...style }}>{children}</div>;
};
const Emoji: React.FC<{ e?: string; size?: number; style?: React.CSSProperties }> = ({ e, size = 220, style }) =>
  e ? <div style={{ fontSize: size, lineHeight: 1.1, fontFamily: EMOJI, ...style }}>{e}</div> : null;
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 440, paddingBottom: 620 }}>
    <div style={{ scale: 0.8, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>{children}</div>
  </AbsoluteFill>
);
const Panel: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color, style }) => {
  const T = useT();
  const paper = T.name === "paper";
  return (
    <div style={{ background: T.panel, border: `${paper ? 4 : 5}px solid ${color ?? T.panelBorder}`, borderRadius: paper ? 18 : 30, boxShadow: paper ? "8px 8px 0 #1D1B18" : T.name === "neon" ? `0 0 26px ${color ?? T.panelBorder}` : "none", ...style }}>{children}</div>
  );
};
const num = (v: number, decimals = 0) => v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
const slideIn = (f: number, s: number) => ({ opacity: fade(f, s), translate: `${interpolate(f, [s, s + 14], [-120, 0], { ...clamp, easing: ease })}px 0px` });

/* ---------- visuals: numbers & charts ---------- */
const Price: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const col = useCol();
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
          <Big size={String(v.value2).length > 7 ? 140 : 200} color={col(v.color2, col("red"))} style={{ whiteSpace: "nowrap" }}>{v.value2}</Big>
          <Label style={{ marginTop: 10 }}>{v.label2}</Label>
        </div>
      )}
    </Stage>
  );
};

const Stamp: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const col = useCol();
  const lines: string[] = v.lines ?? [];
  return (
    <Stage>
      <Emoji e={v.emoji} size={200} style={{ scale: pop(f, 0), marginBottom: 30 }} />
      {lines.map((l, i) => (
        <Big key={i} size={v.size ?? 170} color={i === lines.length - 1 && lines.length > 1 ? col(v.color, T.accent2) : T.fg} style={{ scale: pop(f, 3 + i * 8) }}>{l}</Big>
      ))}
    </Stage>
  );
};

const Split: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const col = useCol();
  const { seconds } = React.useContext(Ctx);
  const parts: { label: string; value: number; display?: string; color?: string }[] = v.parts ?? [];
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  const grow = ramp(f, 8, Math.min(seconds * 0.55, 3) * FPS);
  return (
    <Stage>
      <Emoji e={v.emoji} size={170} style={{ scale: pop(f, 0) }} />
      <Label color={T.accent2} style={{ marginTop: 10, opacity: fade(f, 0) }}>{v.title}</Label>
      <div style={{ display: "flex", width: 900, height: 170, borderRadius: 28, overflow: "hidden", marginTop: 40, background: T.muted, border: T.name === "paper" ? "4px solid #1D1B18" : "none" }}>
        {parts.map((p, i) => (
          <div key={i} style={{ width: `${(p.value / total) * 100 * grow}%`, background: col(p.color, i ? T.accent : T.warn), display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Big size={90} color={T.onAccent} style={{ textShadow: "none", opacity: grow > 0.9 && p.value / total > 0.18 ? 1 : 0 }}>{p.display ?? `${p.value}`}</Big>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start", width: 900 }}>
        {parts.map((p, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, opacity: fade(f, (0.5 + i * 0.35) * seconds * FPS * 0.6) }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, background: col(p.color, i ? T.accent : T.warn) }} />
            <Label style={{ textAlign: "left", fontSize: 46 }}>{p.display} <span style={{ opacity: 0.85 }}>{p.label}</span></Label>
          </div>
        ))}
      </div>
    </Stage>
  );
};

const Counter: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const col = useCol();
  const { seconds } = React.useContext(Ctx);
  const t = ramp(f, 6, Math.min(seconds * 0.7, 3) * FPS, Easing.out(Easing.cubic));
  return (
    <Stage>
      <Emoji e={v.emoji} size={220} style={{ scale: pop(f, 0) }} />
      <Big size={v.size ?? 250} color={col(v.color)} style={{ marginTop: 20 }}>{v.prefix ?? ""}{num(v.value * t, v.decimals ?? 0)}{v.suffix ?? ""}</Big>
      <Label style={{ marginTop: 16, opacity: fade(f, 10) }}>{v.label}</Label>
      {v.note && <Label color={T.accent2} style={{ fontSize: 38, marginTop: 10, opacity: fade(f, 16) }}>{v.note}</Label>}
    </Stage>
  );
};

const Donut: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const col = useCol();
  const { seconds } = React.useContext(Ctx);
  const p = ramp(f, 6, Math.min(seconds * 0.7, 3) * FPS) * (v.percent / 100);
  const r = 280, c = 2 * Math.PI * r;
  return (
    <Stage>
      <Label color={T.accent2} style={{ marginBottom: 30 }}>{v.title}</Label>
      <div style={{ position: "relative", width: 700, height: 700, scale: pop(f, 0) }}>
        <svg width={700} height={700} style={{ rotate: "-90deg" }}>
          <circle cx={350} cy={350} r={r} stroke={T.muted} strokeWidth={110} fill="none" />
          <circle cx={350} cy={350} r={r} stroke={col(v.color)} strokeWidth={110} fill="none" strokeDasharray={`${c * p} ${c}`} />
        </svg>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Big size={170} color={col(v.color)}>{Math.round(p * 100)}%</Big></AbsoluteFill>
      </div>
      <Label style={{ marginTop: 30 }}>{v.label}</Label>
    </Stage>
  );
};

const Grid: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const col = useCol();
  const { seconds } = React.useContext(Ctx);
  const lit = Math.round(ramp(f, 10, Math.min(seconds * 0.75, 3.5) * FPS, Easing.inOut(Easing.cubic)) * v.percent);
  return (
    <Stage>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 60px)", gap: 12 }}>
        {Array.from({ length: 100 }, (_, i) => (
          <div key={i} style={{ fontSize: 48, lineHeight: "60px", fontFamily: EMOJI, scale: pop(f, i * 0.2), opacity: i < lit ? 1 : 0.2, filter: i < lit ? "none" : "grayscale(1)" }}>{v.emoji ?? "🧍"}</div>
        ))}
      </div>
      <Big size={190} color={col(v.color)} style={{ marginTop: 36 }}>{lit}{v.suffix ?? "%"}</Big>
      <Label>{v.label}</Label>
    </Stage>
  );
};

const Compare: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const col = useCol();
  const { seconds } = React.useContext(Ctx);
  const items: { label: string; value: number; display: string; color?: string; emoji?: string }[] = v.items ?? [];
  const max = Math.max(...items.map((i) => i.value)) || 1;
  return (
    <Stage>
      {v.title && <Label color={T.accent2} style={{ marginBottom: 30 }}>{v.title}</Label>}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 60, height: 720 }}>
        {items.map((it, i) => {
          const s = (i * 0.35 * seconds + 0.1) * FPS;
          const h = ramp(f, s, s + 24) * (it.value / max) * 520;
          const c = col(it.color, i ? T.accent : T.warn);
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 250 }}>
              <Big size={84} color={c} style={{ opacity: fade(f, s + 14) }}>{it.display}</Big>
              <div style={{ width: 200, height: h, borderRadius: "24px 24px 0 0", background: c, marginTop: 16, border: T.name === "paper" ? "4px solid #1D1B18" : "none", boxShadow: T.name === "neon" ? `0 0 30px ${c}` : "none" }} />
              <Emoji e={it.emoji} size={80} style={{ marginTop: 14 }} />
              <Label style={{ fontSize: 38, marginTop: 8 }}>{it.label}</Label>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

const List: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const { seconds } = React.useContext(Ctx);
  const items: string[] = v.items ?? [];
  return (
    <Stage>
      {v.title && <Label color={T.accent2} style={{ marginBottom: 30 }}>{v.title}</Label>}
      {items.map((t, i) => {
        const s = (i / Math.max(1, items.length)) * seconds * 0.8 * FPS;
        return (
          <Panel key={i} style={{ display: "flex", alignItems: "center", gap: 24, width: 880, padding: "24px 36px", boxSizing: "border-box", marginBottom: 26, ...slideIn(f, s) }}>
            <Big size={70} color={T.accent}>{v.numbered === false ? "•" : i + 1}</Big>
            <Label style={{ textAlign: "left", fontSize: 50 }}>{t}</Label>
          </Panel>
        );
      })}
    </Stage>
  );
};

const Rows: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const col = useCol();
  const { seconds, platform } = React.useContext(Ctx);
  const rows: { left: string; right: string; color?: string }[] = v.rows ?? [];
  const cta = v.cta !== false;
  return (
    <Stage>
      {rows.map((r, i) => {
        const s = (i / (rows.length + (cta ? 1 : 0))) * seconds * FPS;
        const c = col(r.color, i === rows.length - 1 ? T.accent : T.fg);
        return (
          <Panel key={i} color={c} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 30, width: 900, padding: "26px 40px", boxSizing: "border-box", marginBottom: 28, ...slideIn(f, s) }}>
            <Label style={{ fontSize: 48, textAlign: "left" }}>{r.left}</Label>
            <Big size={r.right.length > 11 ? 66 : 80} color={c} style={{ textAlign: "right", whiteSpace: "nowrap" }}>{r.right}</Big>
          </Panel>
        );
      })}
      {cta && <Cta at={Math.max(0, seconds - 1.2) * FPS} platform={platform} />}
    </Stage>
  );
};

const Cta: React.FC<{ at: number; platform: PlatformName }> = ({ at, platform }) => {
  const f = useF();
  const T = useT();
  return (
    <div style={{ marginTop: 44, scale: pop(f, at) }}>
      <Big size={140} color={T.fg}>{platform === "youtube" ? "SUBSCRIBE" : "FOLLOW"}</Big>
      <Label color={T.accent}>{HANDLE}</Label>
    </div>
  );
};

/* ---------- visuals: story formats ---------- */
// Text-message conversation. messages: [{ from: "me"|"them", text }], name: contact name.
const Chat: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const { seconds } = React.useContext(Ctx);
  const msgs: { from: string; text: string }[] = v.messages ?? [];
  const per = (seconds * 0.85 * FPS) / Math.max(1, msgs.length);
  return (
    <Stage>
      <div style={{ width: 920, background: "#FFFFFF", borderRadius: 50, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.45)", scale: pop(f, 0) }}>
        <div style={{ background: "#F2F2F7", padding: "26px 0", textAlign: "center", fontFamily: "Inter", fontWeight: 700, fontSize: 38, color: "#111" }}>
          <div style={{ fontFamily: EMOJI, fontSize: 64 }}>{v.avatar ?? "👤"}</div>{v.name ?? "Text"}
        </div>
        <div style={{ padding: "30px 34px", display: "flex", flexDirection: "column", gap: 18, minHeight: 520 }}>
          {msgs.map((m, i) => {
            const s = i * per;
            if (f < s) return null;
            const me = m.from === "me";
            return (
              <div key={i} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "78%", background: me ? "#0A84FF" : "#E9E9EB", color: me ? "#FFF" : "#111", fontFamily: "Inter", fontWeight: 600, fontSize: 44, lineHeight: 1.25, padding: "20px 30px", borderRadius: 40, textAlign: "left", scale: pop(f, s), transformOrigin: me ? "right bottom" : "left bottom" }}>{m.text}</div>
            );
          })}
          {msgs.length > 0 && f < (msgs.length - 1) * per && (
            <div style={{ alignSelf: msgs[Math.min(msgs.length - 1, Math.floor(f / per) + 1)]?.from === "me" ? "flex-end" : "flex-start", background: "#E9E9EB", borderRadius: 40, padding: "18px 30px", fontSize: 44, color: "#888", fontFamily: "Inter" }}>
              {"•••".slice(0, 1 + (Math.floor(f / 6) % 3))}
            </div>
          )}
        </div>
      </div>
    </Stage>
  );
};

// Multiple-choice quiz: question, options, answer (index). Correct option lights up at revealAt (0-1 of scene).
const Quiz: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const { seconds } = React.useContext(Ctx);
  const opts: string[] = v.options ?? [];
  const reveal = (v.revealAt ?? 0.7) * seconds * FPS;
  const shown = f >= reveal;
  return (
    <Stage>
      <Label color={T.accent2} style={{ fontSize: 44, marginBottom: 14 }}>{v.kicker ?? "Quick quiz"}</Label>
      <Big size={96} color={T.fg} style={{ width: 920, marginBottom: 40, lineHeight: 1.1 }}>{v.question}</Big>
      {opts.map((o, i) => {
        const right = i === v.answer;
        const c = shown ? (right ? T.accent : T.muted) : T.panelBorder;
        return (
          <Panel key={i} color={c} style={{ width: 860, padding: "22px 34px", boxSizing: "border-box", marginBottom: 22, display: "flex", alignItems: "center", gap: 26, ...slideIn(f, 6 + i * 6), background: shown && right ? T.accent : T.panel, opacity: shown && !right ? 0.45 : fade(f, 6 + i * 6), scale: shown && right ? interpolate(f, [reveal, reveal + 8], [1, 1.06], { ...clamp, easing: springy }) : 1 }}>
            <Big size={70} color={shown && right ? T.onAccent : T.accent2}>{"ABCD"[i]}</Big>
            <Label style={{ textAlign: "left", fontSize: 50 }} color={shown && right ? T.onAccent : T.fg}>{o}</Label>
            {shown && right && <span style={{ marginLeft: "auto", fontFamily: EMOJI, fontSize: 60 }}>✅</span>}
          </Panel>
        );
      })}
    </Stage>
  );
};

// Printed receipt: lines [{label, amount, color?}], total {label, amount}.
const Receipt: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const col = useCol();
  const { seconds } = React.useContext(Ctx);
  const lines: { label: string; amount: string; color?: string }[] = v.lines ?? [];
  const per = (seconds * 0.7 * FPS) / Math.max(1, lines.length + 1);
  const mono = "'DejaVu Sans Mono', monospace";
  return (
    <Stage>
      <div style={{ width: 840, background: "#FFFDF7", color: "#222", fontFamily: mono, padding: "50px 54px 70px", boxSizing: "border-box", boxShadow: "0 30px 80px rgba(0,0,0,0.4)", rotate: "-1.5deg", translate: `0px ${interpolate(f, [0, 12], [-80, 0], { ...clamp, easing: ease })}px`, clipPath: "polygon(0 0,100% 0,100% 97%,95% 100%,90% 97%,85% 100%,80% 97%,75% 100%,70% 97%,65% 100%,60% 97%,55% 100%,50% 97%,45% 100%,40% 97%,35% 100%,30% 97%,25% 100%,20% 97%,15% 100%,10% 97%,5% 100%,0 97%)" }}>
        <div style={{ textAlign: "center", fontWeight: 700, fontSize: 46, letterSpacing: 4 }}>{v.title ?? "RECEIPT"}</div>
        {v.subtitle && <div style={{ textAlign: "center", fontSize: 30, marginTop: 6, color: "#666" }}>{v.subtitle}</div>}
        <div style={{ borderTop: "4px dashed #999", margin: "26px 0" }} />
        {lines.map((l, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 40, margin: "14px 0", opacity: f >= i * per ? 1 : 0, color: l.color ? col(l.color) : "#222" }}>
            <span>{l.label}</span><span style={{ fontWeight: 700 }}>{l.amount}</span>
          </div>
        ))}
        {v.total && (
          <>
            <div style={{ borderTop: "4px dashed #999", margin: "26px 0", opacity: f >= lines.length * per ? 1 : 0 }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 54, fontWeight: 800, opacity: f >= lines.length * per ? 1 : 0, color: v.total.color ? col(v.total.color) : "#111", scale: pop(f, lines.length * per) }}>
              <span>{v.total.label}</span><span>{v.total.amount}</span>
            </div>
          </>
        )}
      </div>
    </Stage>
  );
};

// Myth vs fact: myth gets a red X stamp, then the fact slides in with a check.
const MythFact: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const { seconds } = React.useContext(Ctx);
  const s2 = (v.factAt ?? 0.45) * seconds * FPS;
  return (
    <Stage>
      <Panel color={T.warn} style={{ width: 900, padding: "30px 40px", boxSizing: "border-box", position: "relative", opacity: fade(f, 0) }}>
        <Label color={T.warn} style={{ fontSize: 42 }}>Myth</Label>
        <Big size={80} color={T.fg} style={{ marginTop: 10, lineHeight: 1.1, opacity: f >= s2 ? 0.45 : 1 }}>{v.myth}</Big>
        <div style={{ position: "absolute", right: -40, top: -70, fontFamily: EMOJI, fontSize: 110, scale: pop(f, s2 * 0.6), rotate: "12deg" }}>❌</div>
      </Panel>
      <Panel color={T.accent} style={{ width: 900, padding: "30px 40px", boxSizing: "border-box", marginTop: 40, ...slideIn(f, s2) }}>
        <Label color={T.accent} style={{ fontSize: 42 }}>Fact ✓</Label>
        <Big size={80} color={T.fg} style={{ marginTop: 10, lineHeight: 1.1 }}>{v.fact}</Big>
      </Panel>
    </Stage>
  );
};

// Kinetic typography: lines appear word by word, one highlighted word per line wrapped in *stars*.
const BigText: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const { seconds } = React.useContext(Ctx);
  const lines: string[] = v.lines ?? [];
  const words = lines.flatMap((l, li) => l.split(" ").map((w) => ({ w, li })));
  const per = Math.min(8, (seconds * 0.6 * FPS) / Math.max(1, words.length));
  let k = 0;
  return (
    <Stage>
      <Emoji e={v.emoji} size={170} style={{ scale: pop(f, 0), marginBottom: 20 }} />
      {lines.map((l, li) => (
        <div key={li} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px", width: 960 }}>
          {l.split(" ").map((w, wi) => {
            const s = k++ * per;
            const hi = w.startsWith("*");
            return <Big key={wi} size={v.size ?? 150} color={hi ? T.accent : T.fg} style={{ scale: pop(f, s), opacity: fade(f, s) }}>{w.replace(/\*/g, "")}</Big>;
          })}
        </div>
      ))}
    </Stage>
  );
};

// Numbered steps / timeline with a connecting line.
const Steps: React.FC<{ v: Visual }> = ({ v }) => {
  const f = useF();
  const T = useT();
  const { seconds } = React.useContext(Ctx);
  const steps: { tag: string; text: string }[] = v.steps ?? [];
  const per = (seconds * 0.8 * FPS) / Math.max(1, steps.length);
  return (
    <Stage>
      {v.title && <Label color={T.accent2} style={{ marginBottom: 30 }}>{v.title}</Label>}
      <div style={{ position: "relative", width: 900 }}>
        <div style={{ position: "absolute", left: 58, top: 40, width: 8, height: `${ramp(f, 0, steps.length * per) * 82}%`, background: T.accent, borderRadius: 4 }} />
        {steps.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 34, marginBottom: 34, ...slideIn(f, i * per) }}>
            <div style={{ width: 124, height: 124, borderRadius: "50%", background: T.accent, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: T.name === "neon" ? `0 0 24px ${T.accent}` : "none", border: T.name === "paper" ? "4px solid #1D1B18" : "none" }}>
              <Big size={54} color={T.onAccent} style={{ textShadow: "none" }}>{s.tag}</Big>
            </div>
            <Label style={{ textAlign: "left", fontSize: 50 }}>{s.text}</Label>
          </div>
        ))}
      </div>
    </Stage>
  );
};

const VISUALS: Record<string, React.FC<{ v: Visual }>> = {
  price: Price, stamp: Stamp, split: Split, counter: Counter, donut: Donut, grid: Grid, compare: Compare, list: List, rows: Rows,
  chat: Chat, quiz: Quiz, receipt: Receipt, mythfact: MythFact, bigtext: BigText, steps: Steps,
};

/* ---------- title + scene transitions ---------- */
const Title: React.FC<{ title: string }> = ({ title }) => {
  const T = useT();
  const parts = title.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith("*") ? <span key={i} style={{ color: T.accent }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>));
  if (T.name === "paper") {
    return (
      <div style={{ position: "absolute", top: 190, left: 120, right: 160, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#FFE066", padding: "18px 34px", rotate: "-2deg", boxShadow: "6px 6px 0 rgba(0,0,0,0.15)", fontFamily: "Marker", fontSize: 62, lineHeight: 1.1, color: "#1D1B18", textAlign: "center" }}>{parts}</div>
      </div>
    );
  }
  if (T.name === "neon") {
    return <div style={{ position: "absolute", top: 200, left: 100, right: 140, textAlign: "center", fontFamily: "Bebas", fontSize: 96, letterSpacing: 3, lineHeight: 1, color: T.fg, textTransform: "uppercase", textShadow: `0 0 20px ${T.accent2}` }}>{parts}</div>;
  }
  if (T.name === "chalk") {
    return (
      <div style={{ position: "absolute", top: 180, left: 100, right: 140, textAlign: "center", fontFamily: "Caveat", fontWeight: 700, fontSize: 96, lineHeight: 1, color: T.fg }}>
        {parts}
        <div style={{ height: 6, background: T.fg, opacity: 0.6, margin: "10px auto 0", width: "70%", borderRadius: 3, rotate: "-1deg" }} />
      </div>
    );
  }
  return <div style={{ position: "absolute", top: 200, left: 100, right: 140, textAlign: "center", fontFamily: "Anton", fontSize: 80, lineHeight: 1.05, color: "white", textShadow: "0 8px 0 #000", textTransform: "uppercase" }}>{parts}</div>;
};

const Enter: React.FC<{ children: React.ReactNode; skip: boolean }> = ({ children, skip }) => {
  const f = useCurrentFrame();
  const T = useT();
  if (skip || T.enter === "cut") return <>{children}</>;
  const t = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: ease });
  if (T.enter === "slide") return <AbsoluteFill style={{ translate: `${(1 - t) * 1080}px 0px` }}>{children}</AbsoluteFill>;
  if (T.enter === "zoom") return <AbsoluteFill style={{ scale: 1.25 - 0.25 * t, opacity: t, filter: `blur(${(1 - t) * 12}px)` }}>{children}</AbsoluteFill>;
  return <AbsoluteFill style={{ clipPath: `inset(0 ${(1 - t) * 100}% 0 0)` }}>{children}</AbsoluteFill>;
};

export const Explainer: React.FC<ExplainerProps> = ({ platform, episode, durations }) => {
  const T = THEMES[episode.theme ?? "grid"] ?? THEMES.grid;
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
    <ThemeCtx.Provider value={T}>
      <AbsoluteFill style={{ backgroundColor: T.bg }}>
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
              <Enter skip={i === 0 || isLoop}>
                <Ctx.Provider value={{ platform, seconds, frozen: isLoop, first: i === 0 }}>
                  <V v={shown.visual} />
                </Ctx.Provider>
              </Enter>
              <Captions text={s.text} seconds={durations[s.id] ?? 2} />
            </Sequence>
          );
        })}
        <Title title={episode.title} />
        <div style={{ position: "absolute", top: T.name === "paper" ? 365 : 380, left: 100, right: 140, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 36, letterSpacing: 2, color: T.name === "paper" ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.55)" }}>{HANDLE}</div>
      </AbsoluteFill>
    </ThemeCtx.Provider>
  );
};

const calc: CalculateMetadataFunction<ExplainerProps> = ({ props }) => ({
  durationInFrames: sceneFrames(props.episode, props.durations).reduce((a, b) => a + b, 0),
});

const sample: ExplainerProps = {
  platform: "tiktok",
  durations: { a: 2, b: 2 },
  episode: { id: "sample", title: "Sample *title*", theme: "grid", scenes: [{ id: "a", text: "Hello there.", visual: { type: "price", value: "$10", label: "sample" } }, { id: "b", text: "Bye.", visual: { type: "rows", rows: [{ left: "A", right: "B" }] } }] },
};

export const ExplainerComposition = () => (
  <Composition id="Explainer" component={Explainer} defaultProps={sample} calculateMetadata={calc} durationInFrames={120} fps={FPS} width={1080} height={1920} />
);
