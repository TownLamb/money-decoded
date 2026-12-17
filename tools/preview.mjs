// Quick layout check: renders one frame per scene (fake 4 s timings) for the given episodes.
// Usage: node tools/preview.mjs <id> [<id> ...]   -> out/<id>/preview-<scene>.jpg
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const browserExecutable = fs.globSync?.("/opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell")?.[0] ?? null;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const id of process.argv.slice(2)) {
  const episode = JSON.parse(fs.readFileSync(`episodes/${id}/episode.json`, "utf8"));
  const durations = Object.fromEntries(episode.scenes.map((s) => [s.id, 4]));
  const inputProps = { platform: "tiktok", episode, durations };
  const comp = await selectComposition({ serveUrl, id: "Explainer", inputProps, browserExecutable });
  fs.mkdirSync(`out/${id}`, { recursive: true });
  let t = 0;
  for (const s of episode.scenes) {
    await renderStill({ composition: comp, serveUrl, inputProps, frame: Math.round((t + 3.4) * 30), output: `out/${id}/preview-${s.id}.jpg`, imageFormat: "jpeg", scale: 0.4, browserExecutable });
    t += 4.5;
  }
  console.log("previewed", id);
}
