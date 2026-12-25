#!/usr/bin/env python3
"""Readable scripts (hook, scenes, visuals, title, caption, sources) from the episode files -> scripts/batch-012-041.md"""
import json, pathlib, datetime
R = pathlib.Path(__file__).resolve().parent.parent
BG = dict(lobby="Slick's bank lobby", shop="Burger counter", office="Night office with a city view", mall="Shopping mall", home="Living room", street="Neighborhood street", lot="Slick Motors car lot", gym="Gym", airport="Airport window", show="Game show stage", tax="Tax building", miami="Sunny Miami street", callroom="Dark scam call room", kitchen="Kitchen", roof="Rooftop at night", burst="Bright comic burst", sunset="Miami sunset beach")
MOOD = dict(evil="grinning", smirk="smirking", happy="thrilled", worried="nervous", shock="shocked", angry="annoyed", neutral="curious")
POSE = dict(hat="tips his hat", rub="rubs his hands", hips="hands on hips", shrug="shrugs", up="throws his arms up", upR="raises a fist", upL="raises a fist", right="points at it", left="points at it", give="holds it out", giveL="holds it out", cheeks="grabs his face", hold="arms open", holdR="holds it up", call="on the phone", reach="arms wide", think="thinks", fly="arms out like a plane", shh="whispers behind his hand", idle="stands by")
ACT = dict(run="running", hop="jumping", shake="shaking", float="floating", sway="swaying", laugh="laughing", fall="falls through a trapdoor")
PROP = dict(barrel="barrel", scissors="giant scissors", hammer="giant hammer", safe="wall safe", pig="piggy bank", tag="price tag", tv="TV", sack="money bag", jar="savings jar", check="paycheck", egg="nest egg", shrinkbill="shrinking dollar bill", boulder="rolling debt snowball", footcandle="foot-shaped candle", hook="fishing hook with bait", pile="pile of cash", tow="Slick's tow truck", tollbooth="toll booth", slot="slot machine", bill="cash", paper="paperwork", bag="shopping bag", cart="shopping cart", card="card", gadget="beeping gadget", bucket="leaky bucket")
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
    if t == "board":
        st = v.get("style") or "chalk"
        return dict(chalk="Chalkboard math, Slick teaching", receipt="A giant cash register prints Slick's receipt", score="A game-show scoreboard drops in", calc="Slick hops across a giant calculator's keys", billboard="Slick paints a rooftop billboard from a hanging lift")[st] + ": " + "; ".join(" ".join(x for x in l[:2] if x) for l in v["lines"]) + f'. Big finish: "{v["total"]}{" " + v["sub"].lower() if v.get("sub") else ""}".'
    if t == "tip":
        st = v.get("style") or "phone"
        return f'Dex runs in yelling "{v["shout"]}" ' + dict(phone="and cards slap onto a giant phone", signs="and road signs shoot up, the last one launching Slick into the sky", cards="and throws giant cards that slam in while Slick panics", crates="and crates drop onto Slick's head one by one", list="and ticks off a giant clipboard with a huge pencil")[st] + ": " + ", ".join(" ".join(x for x in r[:2] if x) for r in v["rows"]) + "."
    if t == "kcta":
        g = dict(cage="gets dropped into a cage", squash="gets flattened by a giant prop from his own scheme", tow="gets towed away", treadmill="can't get off the treadmill", chase="gets chased across the screen", barrel="is left wearing only a barrel", mop="has to mop the floor", sink="bobs in the water in a life ring", hook="gets yanked away by a fishing hook", jar="gets shut in a savings jar", roll="gets rolled over by the debt snowball", balloon="floats away on a balloon", fall="falls through a trapdoor")
        return f'{BG[v["bg"]]}. Dex celebrates under a speech bubble: "{v["q"].replace("|", " ")}" Follow button pops in. Slick ' + g[v["gag"]] + "."
    s = BG[v["bg"]] + ". " + ". ".join(who(c) for c in v.get("chars", [])) + "."
    if t == "bars": s += dict(cash=" Cash stacks pile up: ", tower=" Buildings shoot up: ", tube=" Glass tubes fill: ").get(v.get("style"), " Bars grow: ") + ", ".join(f'{b["l"]} {b["t"]}' for b in v["bars"]) + "."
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
