"""Render the 'What It Really Costs' TikTok photo carousels.
usage: python3 tools/make_carousels.py [day ...]   -> carousels/dayN-<slug>/01.png ... 07.png (1080x1920)
Text uses **double stars** to mark the highlighted number."""
import json, re, sys, pathlib, html
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / "public" / "fonts"
HANDLE = "@moneydecoded305"

ICONS = {
 "car": '<path d="M30 120 L55 70 Q62 58 78 58 H182 Q198 58 205 70 L230 120 Q246 124 246 140 V176 Q246 186 236 186 H24 Q14 186 14 176 V140 Q14 124 30 120 Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/><path d="M62 118 L80 80 H180 L198 118 Z" fill="#9FD3FF" stroke="#111" stroke-width="8" stroke-linejoin="round"/><circle cx="66" cy="186" r="26" fill="#111"/><circle cx="194" cy="186" r="26" fill="#111"/><circle cx="66" cy="186" r="10" fill="#ccc"/><circle cx="194" cy="186" r="10" fill="#ccc"/><g fill="#9FD3FF" stroke="#111" stroke-width="5"><circle cx="40" cy="30" r="14"/><circle cx="80" cy="18" r="10"/><circle cx="210" cy="26" r="16"/><circle cx="170" cy="12" r="8"/></g>',
 "coffee": '<path d="M50 70 H190 L176 220 Q174 234 160 234 H80 Q66 234 64 220 Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/><rect x="40" y="48" width="160" height="30" rx="10" fill="#6B3E1E" stroke="#111" stroke-width="10"/><rect x="58" y="120" width="124" height="56" fill="#C8955F" stroke="#111" stroke-width="6"/><path d="M100 30 Q90 12 104 0 M140 30 Q130 12 144 0" stroke="#111" stroke-width="7" fill="none" stroke-linecap="round"/>',
 "washer": '<rect x="30" y="10" width="200" height="230" rx="22" fill="#fff" stroke="#111" stroke-width="10"/><line x1="30" y1="60" x2="230" y2="60" stroke="#111" stroke-width="8"/><circle cx="70" cy="36" r="10" fill="#111"/><circle cx="104" cy="36" r="10" fill="#111"/><circle cx="130" cy="150" r="66" fill="#8FE8E8" stroke="#111" stroke-width="10"/><path d="M80 160 Q105 135 130 160 T180 160" stroke="#fff" stroke-width="10" fill="none"/>',
 "truck": '<path d="M10 60 H170 V200 H10 Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/><path d="M170 100 H215 L246 150 V200 H170 Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/><rect x="34" y="84" width="112" height="56" rx="6" fill="#FFC36B" stroke="#111" stroke-width="7"/><path d="M28 84 H152 L140 64 H40 Z" fill="#FF5E5E" stroke="#111" stroke-width="6"/><circle cx="60" cy="204" r="26" fill="#111"/><circle cx="200" cy="204" r="26" fill="#111"/><circle cx="60" cy="204" r="10" fill="#ccc"/><circle cx="200" cy="204" r="10" fill="#ccc"/>',
 "barber": '<rect x="96" y="0" width="68" height="22" rx="8" fill="#ccc" stroke="#111" stroke-width="8"/><rect x="100" y="22" width="60" height="196" rx="12" fill="#fff" stroke="#111" stroke-width="10"/><clipPath id="pole"><rect x="104" y="26" width="52" height="188" rx="10"/></clipPath><g clip-path="url(#pole)"><path d="M90 40 L170 0 V30 L90 70 Z M90 100 L170 60 V90 L90 130 Z M90 160 L170 120 V150 L90 190 Z M90 220 L170 180 V210 L90 250 Z" fill="#E63946"/><path d="M90 70 L170 30 V45 L90 85 Z M90 130 L170 90 V105 L90 145 Z M90 190 L170 150 V165 L90 205 Z" fill="#2D7FF9"/></g><rect x="96" y="218" width="68" height="22" rx="8" fill="#ccc" stroke="#111" stroke-width="8"/>',
 "tooth": '<path d="M130 40 Q100 14 66 24 Q26 38 34 96 Q40 140 56 186 Q66 226 84 224 Q102 222 106 180 Q112 150 130 150 Q148 150 154 180 Q158 222 176 224 Q194 226 204 186 Q220 140 226 96 Q234 38 194 24 Q160 14 130 40 Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/><path d="M70 70 Q80 54 98 54" stroke="#9FD3FF" stroke-width="10" fill="none" stroke-linecap="round"/>',
 "spray": '<path d="M30 140 H120 L140 120 H170 V170 H140 L120 150 H60 V200 Q60 214 46 214 H36 Q22 214 22 200 V148 Q22 140 30 140 Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/><path d="M170 136 L250 96 M170 145 L256 145 M170 154 L250 194" stroke="#7FD8F5" stroke-width="10" stroke-linecap="round"/><g fill="#7FD8F5" stroke="#111" stroke-width="4"><circle cx="232" cy="70" r="9"/><circle cx="246" cy="220" r="8"/><circle cx="214" cy="120" r="6"/></g>',
}

ICONS.update({
 "card": '<rect x="14" y="50" width="232" height="150" rx="18" fill="#fff" stroke="#111" stroke-width="10"/><rect x="14" y="82" width="232" height="30" fill="#111"/><rect x="36" y="140" width="46" height="34" rx="6" fill="#FFC93C" stroke="#111" stroke-width="6"/><path d="M110 160 H210" stroke="#bbb" stroke-width="10" stroke-linecap="round"/><path d="M200 20 Q214 0 228 20 Q246 8 244 32" stroke="#FF7A1A" stroke-width="8" fill="none" stroke-linecap="round"/>',
 "phone": '<rect x="70" y="6" width="120" height="244" rx="22" fill="#111"/><rect x="80" y="26" width="100" height="196" rx="10" fill="#fff"/><g stroke="#111" stroke-width="5"><rect x="90" y="40" width="36" height="36" rx="8" fill="#E63946"/><rect x="134" y="40" width="36" height="36" rx="8" fill="#1FBF75"/><rect x="90" y="86" width="36" height="36" rx="8" fill="#2D7FF9"/><rect x="134" y="86" width="36" height="36" rx="8" fill="#FFC93C"/><rect x="90" y="132" width="36" height="36" rx="8" fill="#6C4CF1"/><rect x="134" y="132" width="36" height="36" rx="8" fill="#FF7A1A"/></g><circle cx="130" cy="236" r="6" fill="#fff"/>',
 "receipt": '<path d="M50 10 H210 V236 L190 224 L170 236 L150 224 L130 236 L110 224 L90 236 L70 224 L50 236 Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/><path d="M76 56 H184 M76 92 H160 M76 128 H184" stroke="#bbb" stroke-width="10" stroke-linecap="round"/><text x="130" y="200" text-anchor="middle" font-family="A" font-size="52" fill="#1FBF75" stroke="#111" stroke-width="3">$$$</text>',
 "bank": '<path d="M20 90 L130 20 L240 90 Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/><rect x="20" y="90" width="220" height="20" fill="#fff" stroke="#111" stroke-width="8"/><g fill="#fff" stroke="#111" stroke-width="8"><rect x="40" y="116" width="28" height="90"/><rect x="92" y="116" width="28" height="90"/><rect x="140" y="116" width="28" height="90"/><rect x="192" y="116" width="28" height="90"/></g><rect x="10" y="206" width="240" height="26" fill="#fff" stroke="#111" stroke-width="8"/><text x="130" y="80" text-anchor="middle" font-family="A" font-size="44" fill="#111">$</text>',
 "house": '<path d="M20 120 L130 30 L240 120" fill="none" stroke="#111" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path d="M46 104 V230 H214 V104 L130 36 Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/><rect x="108" y="160" width="44" height="70" fill="#FFC93C" stroke="#111" stroke-width="8"/><rect x="64" y="128" width="34" height="34" fill="#9FD3FF" stroke="#111" stroke-width="7"/><rect x="162" y="128" width="34" height="34" fill="#9FD3FF" stroke="#111" stroke-width="7"/>',
})

def rich(t):
    t = html.escape(t)
    return re.sub(r"\*\*(.+?)\*\*", r'<span class="hl">\1</span>', t)

CSS = """
@font-face{font-family:A;src:url('%(f)s/Anton.ttf')}
@font-face{font-family:I;src:url('%(f)s/Inter.ttf');font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:I;color:#111;background:#FFF6E6;position:relative}
.dots{position:absolute;inset:0;background-image:radial-gradient(#0000000f 3px,transparent 3px);background-size:44px 44px}
.blob{position:absolute;width:1500px;height:1500px;border-radius:50%%;left:-210px;top:-980px;background:var(--c)}
.handle{position:absolute;top:150px;left:0;right:0;text-align:center}
.handle span{font:900 34px I;background:#fff;border:5px solid #111;border-radius:40px;padding:6px 26px;box-shadow:6px 7px 0 #111}
.tag{position:absolute;top:300px;left:90px;font:900 30px I;letter-spacing:4px;color:#fff;text-transform:uppercase}
.count{position:absolute;top:300px;right:90px;font:900 30px I;color:#fff}
.card{position:absolute;left:70px;right:70px;top:470px;min-height:900px;background:#fff;border:8px solid #111;border-radius:40px;box-shadow:16px 18px 0 #111;padding:80px 70px;display:flex;flex-direction:column;justify-content:center}
.txt{font:900 90px/1.12 I;letter-spacing:-1.5px}
.hl{color:var(--c);font-family:A;font-weight:400;font-size:1.32em;letter-spacing:0;line-height:1;white-space:nowrap}
.icon{position:absolute;right:70px;top:-170px;width:260px;height:260px;transform:rotate(6deg)}
.bar{position:absolute;bottom:430px;left:120px;right:120px;display:flex;gap:14px}
.bar i{flex:1;height:14px;border-radius:7px;background:#11111122}.bar i.on{background:#111}
.swipe{position:absolute;bottom:330px;left:0;right:0;text-align:center;font:900 34px I;color:#111}
/* hook */
body.hook{background:var(--c)}
.hook .big{position:absolute;top:520px;left:0;right:0;text-align:center;font:400 var(--bs)/1 A;color:#fff;-webkit-text-stroke:10px #111;paint-order:stroke;text-shadow:14px 16px 0 #111}
.hook .unit{position:absolute;top:840px;left:0;right:0;text-align:center;font:400 120px/1 A;color:#FFE14D;-webkit-text-stroke:8px #111;paint-order:stroke;text-shadow:10px 12px 0 #111}
.hook .sub{position:absolute;top:1010px;left:110px;right:110px;text-align:center;font:900 62px/1.18 I;color:#fff}
.hook .hl{color:#FFE14D}
.hook .swipe{bottom:250px}
.hook .icon{right:auto;left:400px;top:1260px;width:280px;height:280px;transform:rotate(-4deg)}
.hook .ribbon{position:absolute;top:330px;left:0;right:0;text-align:center}
.hook .ribbon span{font:900 36px I;letter-spacing:5px;background:#111;color:#fff;padding:12px 30px;border-radius:10px}
/* end */
.end .q{font:900 84px/1.14 I}
.end .follow{margin-top:60px;align-self:center;white-space:nowrap;font:400 60px A;color:#fff;background:var(--c);border:7px solid #111;border-radius:70px;padding:16px 56px;box-shadow:9px 10px 0 #111}
.end .note{margin-top:46px;font:700 30px I;color:#555;text-align:center}
.bubble{position:absolute;left:50%%;margin-left:-110px;top:-150px;width:220px;height:170px}
"""

def page(day, i, n, s):
    c = day["color"]
    css = CSS % {"f": FONTS.as_uri()}
    icon = f'<svg class="icon" viewBox="0 0 260 260">{ICONS[day["icon"]]}</svg>'
    head = f'<!doctype html><html><head><style>{css}</style></head>'
    if i == 0:
        return head + f'''<body class="hook" style="--c:{c};--bs:{min(300, int(1780/len(s["big"])))}px"><div class="dots"></div>
<div class="handle"><span>{HANDLE}</span></div>
<div class="ribbon"><span>WHAT IT REALLY COSTS · #{day["n"]}</span></div>
<div class="big">{html.escape(s["big"])}</div>{"<div class=\"unit\">"+html.escape(s["unit"])+"</div>" if s["unit"] else ""}
<div class="sub">{rich(s["sub"])}</div>{icon}
<div class="swipe" style="color:#fff">SWIPE →</div></body></html>'''
    bar = "".join(f'<i class="{"on" if k <= i else ""}"></i>' for k in range(n))
    if i == n - 1:
        bub = '<svg class="bubble" viewBox="0 0 220 170"><path d="M20 10 H200 Q212 10 212 22 V112 Q212 124 200 124 H90 L46 160 L54 124 H20 Q8 124 8 112 V22 Q8 10 20 10 Z" fill="#FFE14D" stroke="#111" stroke-width="9" stroke-linejoin="round"/><circle cx="70" cy="68" r="11" fill="#111"/><circle cx="110" cy="68" r="11" fill="#111"/><circle cx="150" cy="68" r="11" fill="#111"/></svg>'
        return head + f'''<body class="end" style="--c:{c}"><div class="dots"></div><div class="blob"></div>
<div class="handle"><span>{HANDLE}</span></div><div class="tag">{html.escape(day["name"])}</div><div class="count">{i+1}/{n}</div>
<div class="card">{bub}<div class="q">{rich(s["text"])}</div><div class="follow">FOLLOW FOR THE NEXT ONE</div>
<div class="note">{html.escape(s.get("note",""))}</div></div>
<div class="bar">{bar}</div></body></html>'''
    return head + f'''<body style="--c:{c}"><div class="dots"></div><div class="blob"></div>
<div class="handle"><span>{HANDLE}</span></div><div class="tag">{html.escape(day["name"])}</div><div class="count">{i+1}/{n}</div>
<div class="card">{icon}<div class="txt">{rich(s["text"])}</div></div>
<div class="bar">{bar}</div><div class="swipe">SWIPE →</div></body></html>'''

def main():
    days = json.load(open(ROOT / "carousels" / "week1.json"))
    want = set(sys.argv[1:])
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        for d in days:
            if want and str(d["n"]) not in want: continue
            out = ROOT / "carousels" / f'day{d["n"]}-{d["slug"]}'
            out.mkdir(parents=True, exist_ok=True)
            for i, s in enumerate(d["slides"]):
                f = out / f"{d['n']}-{i+1:02d}.html"
                f.write_text(page(d, i, len(d["slides"]), s))
                pg.goto(f.as_uri()); pg.wait_for_timeout(150)
                pg.screenshot(path=str(out / f"{i+1:02d}.png"))
                f.unlink()
            print(out)
        b.close()

if __name__ == "__main__":
    main()
