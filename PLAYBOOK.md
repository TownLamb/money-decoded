# Money Decoded – daily playbook

This is the routine a scheduled Claude session runs every morning. Goal: one fact-checked,
engaging 25–35 second vertical video per day, posted to YouTube Shorts automatically and
handed to the owner for TikTok through the content calendar.

## POSTING MODE (since 2026-12-27, by the owner)
The Slick & Dex batch (012-041) is finished and posts itself, one video a day. **Scheduled runs:**
1. Do not make, script, voice or render any new video while a later batch item is still `scheduled`.
2. Find the item whose YouTube day (`youtube.date`, else `date`) is today in America/New_York and whose
   `youtube.status` is `scheduled`. If there is none, upload nothing and say so.
3. Upload `youtube.video` (else `videos/<id>-youtube.mp4`) with Windsor `youtube_upload_video`: account `209567`,
   public, category `27`, not made for kids, video URL
   `https://raw.githubusercontent.com/TownLamb/money-decoded/main/<that path>`, and the title, description and
   tags from `episodes/<id>/episode.json` -> `youtube`. No `<` or `>` in the description.
4. Set that item's `youtube.status` to `posted`, `youtube.time` to `Posted` and `youtube.url` to the link;
   commit and push to main.
5. If the upload fails (limit, missing tools, bad file), change nothing and report the reason plainly.
Items still on `standby` (008, 002) stay untouched. When the batch runs out (after Jan 23, 2027), stop and
tell the owner instead of making new videos, until he says how to continue.

## TikTok: still carousels (since 2026-12-28, by the owner)
TikTok now gets the "What It Really Costs" photo carousels (`carousels/`, made by `tools/make_carousels.py`
from `carousels/week1.json`), posted by hand from the calendar page. The Slick & Dex videos go to YouTube only:
their TikTok entries were moved to `tiktok_off`. Never post Money Decoded to TikTok via Windsor.

## Slick & Dex batch 012-041 (made 2026-12-24)
Thirty finished character videos sit on the calendar for Dec 25, 2026 to Jan 23, 2027. The owner asked that
nothing be posted at first; on 2026-12-27 he asked for daily posting, so 015-041 are `scheduled` on their own dates (see POSTING MODE).
- One file per episode, `videos/<id>.mp4`, is used for both TikTok and YouTube (`youtube.video` in `docs/content.json`).
- Scripts: `tools/write_batch.py` -> `episodes/<id>/episode.json`; readable copy in `scripts/batch-012-041.md`.
- Voices: `tools/voiceover_cast.py <id>...`; stills: `node tools/preview_toon.mjs <id>...`; render: `tools/make_toon.py <id>...`;
  calendar: `tools/calendar_batch.py`. Scenes and props: `src/ToonKit.tsx`, `src/ToonProps.tsx`.
- Voice check: `tools/check_voice.py <whisper model dir> <id>...` transcribes every line; fix any line it hears differently.

### Quality bar (owner feedback, Dec 24): match 010-overdraft and 011-gift-cards
- **Never voice letter sounds** ("Shhh", "Psst", "Hmm", "Zzz", "Ugh"): the voice spells them out. Reword the line
  ("Quiet!", "Keep this between us"). `voiceover_cast.py` stops on them; do not remove that guard.
- **Feet:** legs bend at the knee and shoes sit flat on the floor (the `Shoe` rig in `src/ToonPro.tsx`). Look at the feet in every preview.
- **Arms:** each arm (sleeve + hand) is drawn whole, in front of the body. Never put part of an arm on another layer.
- **No floating:** characters stand in the floor, 36 px below the wall line (`Actor` does this). A `y` above 1240 is only for
  standing on a prop, and must match its top. Jumps use `air`, so the shadow stays on the ground.
- **Every scene needs an action**, not just a pose: something lands, breaks, gets thrown, or happens to Slick.
- **Do not repeat set pieces:** rotate board styles, tip styles, chart styles, endings (`src/ToonActs.tsx`) and music moods
  (`audio-gen/toon_music.py`). Render at crf 21 or better.
- Before posting an older one, re-check figures that change (savings rates, inflation, tax limits).

## Hard rules
- **Handle:** the channel handle is `@moneydecoded305` (set in `src/Explainer.tsx` as `HANDLE`).
- **Accounts:** post only to the Money Decoded YouTube channel (Windsor youtube account `209567`).
  Never post to any other account Windsor shows (e.g. Splash & Dash). Never post to TikTok via Windsor.
- **Facts:** every number must trace to a primary or authoritative source (IRS, SSA, Federal Reserve, BLS,
  CFPB, FDIC, myFICO, company 10-K/annual reports, official press releases) or be plain arithmetic shown
  in the description. Use the latest figures for the current year. If a fact can't be verified, change
  the angle or the topic. No guessing.
- **No advice:** explain how money works. No "buy/sell this", no specific products, no promises of
  returns. Example rates are labeled as examples. Descriptions end with
  "Educational content, not financial advice. Voice is AI-generated."
- **Variety (the algorithms punish look-alike videos):**
  - Set `"theme"` on every episode: `grid` (navy graph paper, bold), `paper` (cream notebook, marker font,
    sticky-note title), `neon` (black, glowing words, one big word at a time), `chalk` (green chalkboard,
    handwriting). Never use the same theme two days in a row; use each at least once a week.
    Look at the last 3 calendar items' themes before choosing.
  - Vary the hook type: chat (text conversation), quiz (guess the answer), mythfact (myth busted),
    bigtext (bold statement), price/counter (shocking number). No hook type two days in a row.
  - Each video mixes at least 4 different visual types; don't reuse the exact scene sequence of any of
    the last 7 videos.
- **YouTube is one upload a day** (Windsor's plan limit). Each calendar item's YouTube day is `youtube.date`
  if set, otherwise its `date`. A run uploads only the item whose YouTube day is today, even if today's
  TikTok item is a different video. When you finish a new video and another item already holds its
  YouTube day, set its `youtube.date` (and `youtube.time`) to the first free day after the last one taken.
- **Standby:** never upload an item whose `youtube.status` is `standby`, and never give it a new date,
  until the owner says to.
- Never commit secrets. Never touch `tiktok/auth/`.

## Topic mix
- **Wednesday:** company of the week (how a company/industry makes money).
- **All other days:** personal money (interest, 401(k), IRAs, credit scores, taxes, paychecks,
  inflation, budgeting math, loans, insurance basics, savings accounts...).
- Take today's topic from `docs/content.json` (the item dated today, timezone America/New_York).
  If today's item already has a finished video (e.g. made in advance), just post it.
- Keep the calendar planned at least 7 days ahead, following the mix and never repeating a topic
  (check `episodes/`).

## Steps
1. `git pull`. Setup if needed: `npm ci`; `pip install kokoro-onnx soundfile scipy numpy`
   (the voice model downloads itself on first run).
2. Research today's topic (WebSearch, then read the primary source with `curl`; the official
   sites like irs.gov, federalreserve.gov, myfico.com, sec.gov, consumerfinance.gov, bls.gov, ssa.gov are allowed). Note each number and its source.
3. Write `episodes/<NNN>-<slug>/episode.json` (NNN = next number; see `episodes/003-compound-interest`
   for the format). Script rules (from the social-media-skills WATCH framework):
   - 75–90 words total, 6–7 scenes; scene 1 is the hook: a striking number or contrast,
     fully visible on the first frame (`price` visual works well).
   - **Lessons from the first 4 videos (Dec 19 stats):** the hook must show a big dollar amount or
     percentage on the very first frame and say it in the first words (videos that opened on a joke or
     chat with no number got 8-19 views; number-first ones got 85-113). Quiz hooks did best on YouTube.
   - The second-to-last scene (`rows`) must ask viewers to comment with a specific question
     (e.g. "Which one surprised you? Tell me in the comments."), and the caption ends with that question + 👇.
   - The last scene is `{"type": "loop"}` with a short line that runs back into scene 1's first words.
   - Captions in `text`; anything the voice must read differently goes in `say`
     (numbers spelled out: "nineteen eighty-five", "US" never "U.S.", "%" as "percent").
   - Visual types: price, stamp, split, counter, donut, grid, compare, list (`numbered: false` for bullets),
     rows (payoff + follow CTA), loop, plus chat (`name`, `avatar`, `messages: [{from: me|them, text}]`),
     quiz (`kicker`, `question`, `options`, `answer`, `revealAt`), receipt (`title`, `subtitle`,
     `lines: [{label, amount, color}]`, `total`), mythfact (`myth`, `fact`, `factAt`),
     bigtext (`lines`, `*word*` highlighted), steps (`title`, `steps: [{tag, text}]`).
     Examples of each: `episodes/004`–`008`. `node tools/preview.mjs <id>` renders quick stills
     (`out/<id>/preview-*.jpg`) before spending time on voice and render.
     Keep on-screen labels short (they must not wrap).
   - Title: 4–7 words with one `*highlighted*` word. Add `caption`, `youtube` (title with #shorts,
     description with sources, tags) and `sources`.
4. `python3 tools/make_episode.py <id>` → `videos/<id>-tiktok.mp4`, `videos/<id>-youtube.mp4`
   and frames in `out/<id>/still-*.jpg`. Look at every frame; fix overlaps, wrapping or
   unreadable text and render again. Check the video is under 100 MB.
5. Update `docs/content.json`: today's item → `status: "ready"`, `kind`, `tiktok`
   (time "7:00 PM", video path, caption, status "ready"), `youtube`, `sources`. Extend the plan.
6. Commit (`videos/`, `episodes/`, `docs/content.json`) and push to `main`.
7. Upload the item whose YouTube day is today (see the hard rules; it may not be today's TikTok item)
   to YouTube with Windsor `youtube_upload_video` (account `209567`), video URL
   `https://raw.githubusercontent.com/TownLamb/money-decoded/main/videos/<id>-youtube.mp4`,
   privacy public, not made for kids, category 27 (Education), title/description/tags from the episode.
   Then set `youtube.status: "posted"` and `youtube.url` in `docs/content.json`, commit and push.
8. Tell the owner (push notification): "Today's Money Decoded video is ready: <title>.
   Post it on TikTok from ownurwhy.com/moneydecoded".

## Where things are
- Calendar: https://ownurwhy.com/moneydecoded (copy of `docs/calendar.html`, reads `docs/content.json`
  from this repo) and https://townlamb.github.io/money-decoded/calendar.html
- Template: `src/Explainer.tsx`; pipeline: `tools/make_episode.py`; music: `audio-gen/music.py`.
