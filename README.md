# money-decoded

The video setup for **Money Decoded** (@moneydecoded305): short faceless videos about how money works, made entirely in code.

- **Video:** [Remotion](https://www.remotion.dev) (React → MP4), 1080×1920 vertical
- **Voice:** Kokoro, a free text-to-speech model that runs locally
- **Music and sound effects:** generated in code (`audio-gen/music.py`), so no copyright claims

## Layout
| Path | What it is |
|---|---|
| `src/MoneyShort2.tsx` | **Current template** (instant hook, seamless loop). Compositions `Costco2-TikTok` and `Costco2-YouTube` |
| `src/MoneyShort.tsx` | Earlier version, plus the branding stills (`Logo`, `Banner`, `Cover`) |
| `src/money2-script.json` | Script: `text` is shown in captions, optional `say` is what the voice reads (e.g. "nineteen eighty-five") |
| `src/money2-durations.json` | Voice line lengths, written by the voice script |
| `tools/voiceover.py` | Makes the voiceover: one WAV per scene, silence trimmed, "U.S." read as "US" |
| `audio-gen/music.py` | Generates the background music and the whoosh sound effect |
| `public/` | Fonts, voiceover, music and sound effects used when rendering |
| `videos/` | Finished videos, ready to post |
| `brand/` | Profile picture, YouTube banner, cover image |

## Making a video
```bash
npm install
pip install kokoro-onnx soundfile scipy numpy
```
Download the voice model files once (about 350 MB, not stored in this repo):
```bash
mkdir -p ~/kokoro && cd ~/kokoro && curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx && curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```
Then:
```bash
python3 tools/voiceover.py ~/kokoro src/money2-script.json public/vo 1.3 > src/money2-durations.json
```
```bash
python3 audio-gen/music.py <tmp-dir-with-music-and-sfx-subfolders> <seconds> <seed>
```
```bash
npx remotion render Costco2-TikTok out/video-tiktok.mp4
```
Finally, normalize loudness to -14 LUFS:
```bash
ffmpeg -i out/video-tiktok.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k videos/video-tiktok.mp4
```

## Rules every video follows
- Fact-check every number and list the sources in the YouTube description. Explain how money works; never give investment advice.
- Instant hook on the first frame, a half-second pause between scenes, and a loop back to the opening at the end.
- Different topic, layout and charts each time, so YouTube doesn't treat the channel as repetitive.
- Turn on the AI-content label (the voice is AI).
