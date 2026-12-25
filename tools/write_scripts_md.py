#!/usr/bin/env python3
"""Readable scripts (hook, scenes, visuals, title, caption, sources) from the episode files -> scripts/batch-012-041.md"""
import json, pathlib, datetime
R = pathlib.Path(__file__).resolve().parent.parent
BG = dict(lobby="Slick's bank lobby", shop="Burger counter", office="Night office with a city view", mall="Shopping mall", home="Living room", street="Neighborhood street", lot="Slick Motors car lot", gym="Gym", airport="Airport window", show="Game show stage", tax="Tax building", miami="Sunny Miami street", callroom="Dark scam call room", kitchen="Kitchen", roof="Rooftop at night", burst="Bright comic burst", sunset="Miami sunset beach")
MOOD = dict(evil="grinning", smirk="smirking", happy="thrilled", worried="nervous", shock="shocked", angry="annoyed", neutral="curious")
POSE = dict(hat="tips his hat", rub="rubs his hands", hips="hands on hips", shrug="shrugs", up="throws his arms up", upR="raises a fist", upL="raises a fist", right="points at it", left="points at it", give="holds it out", giveL="holds it out", cheeks="grabs his face", hold="arms open", holdR="holds it up", call="on the phone", reach="arms wide", think="thinks", fly="arms out like a plane", shh="whispers behind his hand", idle="stands by")
ACT = dict(run="running", hop="jumping", shake="shaking", float="floating", sway="swaying", laugh="laughing", fall="falls through a trapdoor")
PROP = dict(pig="piggy bank", tag="price tag", tv="TV", sack="money bag", jar="savings jar", check="paycheck", egg="nest egg", shrinkbill="shrinking dollar bill", boulder="rolling debt snowball", footcandle="foot-shaped candle", hook="fishing hook with bait", pile="pile of cash", tow="Slick's tow truck", tollbooth="toll booth", slot="slot machine", bill="cash", paper="paperwork", bag="shopping bag", cart="shopping cart", card="card", gadget="beeping gadget", bucket="leaky bucket")
def names(items):
    seen = []
    for i in items:
        n = PROP.get(i["p"], i["p"]); l = i.get("t") if isinstance(i.get("t"), str) else i.get("title")
        n = f'{n} ("{l}")' if l else n
        if n not in seen: seen.append(n)
    return ", ".join(seen[:4])
def who(c):
    nm = "Grandma" if c.get("fit") == "gran" else c["w"].capitalize()
    last = lambda v: v if isinstance(v, str) else v[-1][1]
    p = POSE.get(last(c.get("p", "idle")), "")
    if nm == "Grandma": p = p.replace("his", "her")
    a = ACT.get(c.get("act"))
    h = c.get("hold"); hold = f", holding {PROP.get(h['p'], h['p'])}" if h else ""
    return f"{nm}, {MOOD.get(last(c.get('m', 'neutral')))}, {p}{hold}" + (f", {a}" if a else "")
def vis(v):
    t = v["type"]
    if t == "board": return "Chalkboard math: " + "; ".join(" ".join(x for x in l[:2] if x) for l in v["lines"]) + f'. Big finish: "{v["total"]}{" " + v["sub"].lower() if v.get("sub") else ""}". Slick teaches with a pointed finger.'
    if t == "tip": return f'Dex bursts in on a comic burst yelling "{v["shout"]}" beside a giant phone: ' + ", ".join(" ".join(x for x in r[:2] if x) for r in v["rows"]) + ". Slick panics in the corner."
    if t == "kcta": return f'{BG[v["bg"]]}. Dex celebrates under a speech bubble: "{v["q"].replace("|", " ")}" Follow button pops in. Slick ' + dict(peek="sulks at the edge", fall="falls through a trapdoor", cry="grabs his face", sneak="sneaks past", float="floats away on a balloon", hop="stomps his feet")[v["gag"]] + "."
    s = BG[v["bg"]] + ". " + ". ".join(who(c) for c in v.get("chars", [])) + "."
    if t == "bars": s += " Bars grow: " + ", ".join(f'{b["l"]} {b["t"]}' for b in v["bars"]) + "."
    if t == "grid": s += f' {v["hot"]} of {v["n"]} little people light up.'
    if v.get("items"): s += f" Props: {names(v['items'])}."
    if v.get("tx"): s += " On screen: " + " / ".join(f'"{x["t"].replace("|", " ")}"' for x in v["tx"]) + "."
    return s
def load(): return [json.loads(p.read_text()) for p in sorted((R / "episodes").glob("*/episode.json")) if "012" <= p.parent.name < "042"]
def md():
    o = ["# Money Decoded: 30 Slick & Dex scripts", "", "Dec 25, 2026 to Jan 23, 2027. One video a day.", ""]
    for e in load():
        d = datetime.date.fromisoformat(e["date"])
        o += [f"## {e['id'][:3]}. {e['title'].replace('*', '')}", f"**{d:%a, %b} {d.day}** · Hook: {e['scenes'][0]['text']}", "", "| # | Who | Line | Visual |", "|---|---|---|---|"]
        for i, s in enumerate(e["scenes"], 1):
            w = "Grandma" if s.get("voice") else s["who"].capitalize()
            o.append(f"| {i} | {w} | {s['text']} | {vis(s['visual']).replace('|', '/')} |")
        o += ["", f"**YouTube title:** {e['youtube']['title']}", "", f"**Caption:** {e['caption']}", "", "**Fact check:**", ""] + [f"- {x}" for x in e["sources"]] + [""]
    return "\n".join(o)
if __name__ == "__main__":
    (R / "scripts").mkdir(exist_ok=True); (R / "scripts/batch-012-041.md").write_text(md()); print(len(md()))
