// Stills for ToonPro/ToonKit episodes, 2 per scene, without needing voices.
// Usage: node tools/preview_toon.mjs <id> [<id> ...] -> out/<id>/p-<scene>-{a,b}.jpg
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const dir = fs.readdirSync("/opt/pw-browsers").find((d) => d.startsWith("chromium_headless_shell-"));
const browserExecutable = dir ? `/opt/pw-browsers/${dir}/chrome-headless-shell-linux64/chrome-headless-shell` : null;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
// QS="0.1,0.25" picks other moments, SC=0.4 a bigger still, ONLY="s6,s7" only some scenes
const QS = (process.env.QS ?? "0.4,0.83").split(",").map((q, i) => ["abcdefghijkl"[i], +q]);
const SC = +(process.env.SC ?? 0.25), ONLY = process.env.ONLY?.split(",");
const browser = await openBrowser("chrome", { browserExecutable });
for (const id of process.argv.slice(2)) {
  const episode = JSON.parse(fs.readFileSync(`episodes/${id}/episode.json`, "utf8"));
  const durations = Object.fromEntries(episode.scenes.map((s) => [s.id, 3.5]));
  const mouth = Object.fromEntries(episode.scenes.map((s) => [s.id, Array.from({ length: 105 }, (_, i) => (i % 7 < 4 ? 0.6 : 0))]));
  const inputProps = { platform: "tiktok", episode, durations, mouth };
  const composition = await selectComposition({ serveUrl, id: "ToonPro", inputProps, puppeteerInstance: browser });
  fs.mkdirSync(`out/${id}`, { recursive: true });
  let t = 0;
  for (const [i, s] of episode.scenes.entries()) {
    const n = Math.ceil((3.5 + (i === 0 ? 0.3 : 0) + (i === episode.scenes.length - 1 ? 1.3 : 0.45) + (s.hold ?? 0)) * 30);
    if (!ONLY || ONLY.includes(s.id)) for (const [k, q] of QS)
      await renderStill({ composition, serveUrl, inputProps, frame: t + Math.round(n * q), output: `out/${id}/p-${s.id}-${k}.jpg`, imageFormat: "jpeg", scale: SC, puppeteerInstance: browser });
    t += n;
  }
  console.log("previewed", id);
}
await browser.close({ silent: true });
process.exit(0);
