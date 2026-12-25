#!/usr/bin/env python3
"""Writes episodes 012-041 (Slick & Dex, ToonKit scenes) to episodes/<id>/episode.json.
Usage: python3 tools/write_batch.py            (all)
Each scene is (speaker, caption text, visual). `say` (what the voice reads) is made from the text."""
import json, pathlib, re, sys
from datetime import date, timedelta
from num2words import num2words
ROOT = pathlib.Path(__file__).resolve().parent.parent
G = 1240

# ---------- voice text ----------
def words(n):
    n = n.replace(",", "")
    if "." in n:
        a, b = n.split(".")
        return num2words(int(a or 0)) + " point " + " ".join(num2words(int(d)) for d in b)
    return num2words(int(n)).replace(",", "").replace(" and ", " ")
def speak(t):
    t = t.replace("401(k)", "four oh one kay").replace("ReportFraud.ftc.gov", "report fraud dot F T C dot gov").replace("SSA.gov", "SSA dot gov").replace("W-4", "W four")
    t = re.sub(r"\bAPR\b", "A P R", t); t = re.sub(r"\bIRAs?\b", "I R A", t)
    t = re.sub(r"\b20(2\d)\b", lambda m: "twenty " + num2words(int(m[1])), t)
    def money(m):
        n, u = m[1], m[2] or ""
        if u: return f"{words(n)}{u} dollars"
        if "." in n:
            a, b = n.split("."); return f"{words(a)} dollars {words(b)} cents" .replace("dollars", "dollars and", 1) if int(a) else f"{words(b)} cents"
        return words(n) + (" dollar" if n == "1" else " dollars")
    t = re.sub(r"\$([\d,]*\d(?:\.\d+)?)( million| billion)?", money, t)
    t = re.sub(r"(\d[\d,]*(?:\.\d+)?)%", lambda m: words(m[1]) + " percent", t)
    t = re.sub(r"\d[\d,]*(?:\.\d+)?", lambda m: words(m[0].rstrip(",")) + ("," if m[0].endswith(",") else ""), t)
    return t

# ---------- scene helpers ----------
def S(x=540, m="smirk", p="idle", **k): return dict(w="slick", x=x, m=m, p=p, **k)
def D(x=540, m="neutral", p="idle", **k): return dict(w="dex", x=x, m=m, p=p, **k)
def I(p, x, y, s=1, **k): return dict(p=p, x=x, y=y, s=s, **k)
def big(t, y=530, **k): return dict(k="big", t=t, y=max(y, 535), **k)
def tx(t, y=640, **k): return dict(k="t", t=t, y=max(y, 345 + int(k.get("size", 60))), **k)
def sub(t, y=640, **k): return dict(k="sub", t=t, y=y, size=k.pop("size", 44), **k)
def pill(t, y=640, **k): return dict(k="pill", t=t, y=y, **k)
def bub(t, x, y, **k): return dict(k="bubble", t=t, x=x, y=y, **k)
def fx(k, **a): return dict(k=k, **a)
def kit(bg, chars=(), items=(), t=(), f=(), **k): return dict(type="kit", bg=bg, chars=list(chars), items=list(items), tx=list(t), fx=list(f), **k)
def board(lines, total, sub=None, **k): return dict(type="board", lines=[list(l) for l in lines], total=total, sub=sub, **k)
def bars(bg, bs, chars=(), t=(), **k): return dict(type="bars", bg=bg, bars=[dict(l=b[0], t=b[1], h=b[2], c=b[3], **(b[4] if len(b) > 4 else {})) for b in bs], chars=list(chars), tx=list(t), **k)
def grid(bg, n, hot, chars=(), t=(), **k): return dict(type="grid", bg=bg, n=n, hot=hot, chars=list(chars), tx=list(t), **k)
def tip(title, rows, shout="HOLD UP!", **k): return dict(type="tip", title=title, rows=[(list(r) + ["", ""])[:3] if not isinstance(r, str) else [r, "", ""] for r in rows], shout=shout, **k)
def cta(q, bg="sunset", gag="peek", **k): return dict(type="kcta", q=q, bg=bg, gag=gag, **k)
RED, GREEN, GOLD, PUR, BLUE, MINT = "#EF3B4A", "#1FBF75", "#FFC93C", "#5B2C93", "#3D7BE0", "#8CFFC1"

EP = []
def ep(slug, title, kind, scenes, caption, yt, desc, tags, sources): EP.append(dict(slug=slug, title=title, kind=kind, scenes=scenes, caption=caption, yt=yt, desc=desc, tags=tags, sources=sources))
s, d = "slick", "dex"

# 012 ------------------------------------------------------------------
ep("savings-account", "The bank's $40 *thank-you*", "money", [
 (s, "$40. That's my thank-you gift for borrowing your $10,000 all year.", kit("lobby", [S(400, "evil", [[0, "give"], [.5, "hat"]], look=[.6, 0])], [I("coin", 790, 900, 1, bob=1)], [big("$40"), sub("A YEAR · ON $10,000", 640)], [fx("spark")])),
 (s, "The average savings account pays about 0.4%. Adorable, right?", kit("lobby", [S(300, "smirk", "right", look=[.7, 0])], [I("pig", 760, 960, 1.15, t="0.4%", bob=.6)], [tx("NATIONAL AVERAGE", 470, size=70), sub("SAVINGS RATE: ABOUT 0.4%", 550, c=GOLD)], note="FDIC national rate, savings: 0.38% (July 2026)", tint="#123A5A")),
 (s, "I take your money, lend it out for way more, and hand you the crumbs.", kit("office", [S(540, [[0, "evil"], [.6, "happy"]], [[0, "reach"], [.55, "up"]]), D(170, "neutral", "giveL", s=.55, y=G+30, look=[.7, 0])], [I("sack", 940, 1110, .9, t="$$$"), I("coin", 230, 830, .35, at=.62)], [pill("LOANS: BIG MONEY", 430, x=700, bg=GREEN, at=.25), pill("YOU: CRUMBS", 560, x=300, at=.62)], [fx("suck", a=[250, 950], b=[900, 1000])])),
 (d, "Wait. Some insured accounts are paying around 4%?", kit("home", [D(330, "shock", [[0, "think"], [.4, "up"]], look=[.6, -.2])], [I("phone", 760, 820, .95, r=5, title="COMPARE RATES", rows=[["Big bank", "0.4%", "r"], ["Online A", "4%", "g"], ["Online B", "4%", "g"]])], [], note="Rates change daily · example rates, Dec 2026")),
 (s, "Quiet! At 4%, that same $10,000 makes $400 a year.", board([["Your money", "$10,000"], ["At 0.4%", "$40", "r"], ["At 4%", "$400", "g"]], "10X", "THE INTEREST", m="worried", char=dict(p="shh"), note="Simple yearly interest, example rates")),
 (s, "Same money. Ten times the interest. Please stop telling people!", kit("lobby", [S(540, "worried", "cheeks", sweat=True, act="shake", s=.85)], [I("megaphone", 200, 800, .9, at=.3), I("megaphone", 890, 760, .8, at=.45, flip=True)], [tx("SAME MONEY", 440, size=84), tx("10X THE INTEREST", 540, size=84, c=GOLD, at=.25)], tint="#5A0F2E")),
 (d, "Rates move, so compare before you switch. What does your savings pay? Follow for more!", cta("WHAT DOES YOUR|SAVINGS PAY?")),
], "Your bank might be paying you $40 a year on $10,000 😳 What rate is your savings getting? 👇 #savingsaccount #highyieldsavings #personalfinance #moneytips #financetok",
 "The bank's $40 thank-you gift #shorts", "Why the same $10,000 can earn $40 or $400 a year.", ["savings account", "high yield savings", "personal finance", "interest rates", "money tips"],
 ["FDIC National Rates and Rate Caps via FRED (SNDR): national savings rate 0.38% in July 2026, shown as about 0.4%. https://fred.stlouisfed.org/series/SNDR", "Visbanking rate table, Dec 9, 2026: highest listed high-yield savings rate 4.40% (4% used as a round example; rates change). https://visbanking.com/rates", "Math: $10,000 x 0.4% = $40; $10,000 x 4% = $400 a year"])

# 013
ep("paycheck", "Who ate your *paycheck?*", "money", [
 (s, "$76.50. It vanishes from every $1,000 you earn, and I love watching your face.", kit("tax", [S(300, "evil", [[0, "hat"], [.5, "right"]])], [I("check", 720, 960, .78, bites=1)], [big("$76.50"), sub("GONE FROM EVERY $1,000", 640)], [fx("spark")])),
 (s, "Payday! You were expecting a thousand bucks. How cute.", kit("office", [D(330, [[0, "happy"], [.6, "worried"]], [[0, "up"], [.6, "cheeks"]], act="hop"), S(850, "smirk", "hips", s=.66, look=[-.8, 0])], [I("check", 540, 600, .75, bob=1)])),
 (s, "First bite, Social Security, 6.2%. Second bite, Medicare, 1.45%.", kit("kitchen", [S(250, "happy", "rub", s=.7, act="laugh")], [I("check", 690, 860, .95, bites=2, wob=.4)], [pill("SOCIAL SECURITY 6.2%", 430, at=.18), pill("MEDICARE 1.45%", 550, at=.6, bg=PUR)], note="Employee share · Social Security applies up to $184,500 in 2026")),
 (s, "Then federal income tax. Maybe state tax. Maybe health insurance. Chomp, chomp, chomp!", kit("kitchen", [S(540, "evil", "up", s=.8, act="laugh")], [I("check", 540, 1010, .8, bites=5, front=True)], [pill("FEDERAL TAX", 420, x=300, at=.08, r=-4), pill("STATE TAX", 420, x=790, at=.3, bg=BLUE, r=3), pill("INSURANCE", 540, x=540, at=.52, bg=GREEN)])),
 (d, "Who invited all these people to my paycheck?", kit("home", [D(540, "angry", [[0, "hips"], [.4, "shrug"]], s=.85), S(60, "smirk", "hat", s=.5, y=G+60, look=[.8, 0])], [I("check", 540, 520, .7, t="???", bites=4)], a="#F28C5E", b="#FFD3A8")),
 (s, "Here's the secret. Your boss pays another 7.65% on top, and most people never notice.", board([["Your share", "7.65%", "r"], ["Boss's share", "7.65%", "g"], ["Per $1,000", "$76.50 x 2"]], "$153", "PAYROLL TAX PER $1,000", note="IRS Topic 751 / SSA payroll tax rates")),
 (d, "So read your pay stub. Every line has a name, and mistakes happen.", tip("PAY STUB", [["Gross pay", "✓", "g"], ["Taxes", "✓", "g"], ["Benefits", "✓", "g"], ["Take-home", "✓", "g"]], "HEY!")),
 (d, "What takes the biggest bite out of your check? Follow for more!", cta("WHAT TAKES YOUR|BIGGEST BITE?", "miami", "sneak")),
], "$76.50 of every $1,000 is gone before you see it 🧾 What takes the biggest bite out of your check? 👇 #paycheck #taxes #fica #personalfinance #moneytok",
 "Who ate your paycheck? #shorts", "Where your paycheck goes before you get it.", ["paycheck", "payroll tax", "FICA", "taxes", "personal finance"],
 ["IRS Topic no. 751: Social Security 6.2% and Medicare 1.45%, paid by the employee and matched by the employer. https://www.irs.gov/taxtopics/tc751", "SSA: Social Security tax applies up to $184,500 of wages in 2026 and $192,300 in 2027. https://www.ssa.gov/oact/cola/cbb.html", "Math: $1,000 x 7.65% = $76.50; x 2 = $153"])

# 014
ep("emergency-fund", "I own you for *$400*", "money", [
 (s, "$400. That's all it takes for me to own your month.", kit("street", [S(330, "evil", [[0, "rub"], [.5, "right"]])], [I("tire", 770, 1080, 1, wob=1)], [big("$400"), sub("ONE SURPRISE BILL", 640)])),
 (s, "Your tire blows. Your tooth cracks. And I show up with a clipboard.", kit("street", [S(800, "smirk", "give", s=.7, at=.55, **{"in": "right"}, look=[-.8, 0], flip=True, hold=dict(p="paper", s=.45, title="LOAN")), D(320, "shock", "cheeks", s=.74, sweat=True)], [I("tire", 230, 560, .8, at=.05, wob=1), I("tooth", 540, 560, .8, at=.3, wob=1)], punch=[.05, .3])),
 (s, "The Fed asked about a $400 surprise. 37% of adults wouldn't cover it with just cash or its equivalent.", grid("lobby", 100, 37, [S(930, "evil", "upL", s=.5, y=G+40)], [tx("37% OF ADULTS", 420, size=88), sub("WOULDN'T PAY $400 WITH CASH ALONE", 500, c=GOLD)], cols=10, gs=.52, gy=590, rg=64, gx=430, note="Federal Reserve SHED, published May 2026 (cash or equivalent)", tint="#1E0A3A")),
 (s, "So they borrow. And borrowed money is my favorite food.", kit("kitchen", [S(540, "happy", "hold", s=.85, act="laugh")], [I("burger", 540, 1030, .8, front=True, bob=.4)], [tx("YUM.", 460, size=130, at=.55, c=GOLD)], [fx("rain", n=10, at=.5)])),
 (d, "What if I just save $20 a week?", kit("home", [D(330, "happy", [[0, "think"], [.4, "right"]])], [I("jar", 770, 940, 1.05, fill=.25, t="$20", sub="A WEEK"), I("bill", 770, 560, 1, to=[770, 860], t=[.45, .75], out=.76)])),
 (s, "$20 a week? In 20 weeks you'd have $400. I'd starve!", bars("lobby", [["WEEK 5", "$100", 130, GREEN, dict(at=.12)], ["WEEK 10", "$200", 250, GREEN, dict(at=.28)], ["WEEK 20", "$400", 460, GOLD, dict(at=.44)]], [S(900, "worried", "cheeks", s=.6, sweat=True, act="shake")], tint="#5A0F2E", cx=400)),
 (d, "Start small, then keep building. What was your last surprise bill? Follow for more!", cta("YOUR LAST|SURPRISE BILL?", "home", "cry")),
], "One $400 surprise and he owns your month 😈 What was your last surprise bill? 👇 #emergencyfund #savingmoney #personalfinance #moneytips #financetok",
 "He owns you for $400 #shorts", "Why a small emergency fund matters, with the Federal Reserve's $400 question.", ["emergency fund", "saving money", "budgeting", "personal finance", "money tips"],
 ["Federal Reserve, Economic Well-Being of U.S. Households in 2025 (May 2026): 63% would cover a $400 emergency expense using cash or its equivalent, so 37% would not. Some of them could still pay another way. https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-executive-summary.htm", "Math: $20 x 20 weeks = $400"])

# 015
ep("inflation", "The thief who never *breaks in*", "money", [
 (s, "$37. I sneak that onto every $1,000 of stuff you buy.", kit("roof", [S(340, "evil", [[0, "shh"], [.5, "rub"]])], [I("sack", 780, 1100, 1, t="$37")], [big("+$37"), sub("ON EVERY $1,000 YOU SPEND", 640)])),
 (s, "My name? Inflation. I don't break in. I just move the price tags.", kit("mall", [S(330, "smirk", [[0, "hat"], [.45, "right"]], look=[.8, 0])], [I("tag", 760, 780, 1, t="$1,000", out=.55), I("tag", 760, 780, 1.12, t="$1,037", c="#FFD0D5", c2=RED, at=.55, wob=.6)], [bub("HI, I'M INFLATION", 420, 440, size=64, tail=-40)])),
 (s, "Prices rose 3.7% in the last year. So a $1,000 shopping list now costs $1,037.", board([["Last year's list", "$1,000"], ["Prices rose", "3.7%", "r"]], "$1,037", "SAME LIST TODAY", note="BLS Consumer Price Index, 12 months to Nov 2026")),
 (s, "And the cash under your mattress? Still says $1,000. It just buys less. Shrink, shrink, shrink!", kit("home", [S(230, "happy", "up", s=.6, act="laugh")], [I("shrinkbill", 660, 720, 1)], [tx("SAME NUMBER, LESS STUFF", 440, size=70)], a="#33407A", b="#7C8BD0")),
 (d, "Wait, my savings has to earn more than prices rise, just to keep up?", kit("gym", [D(480, "worried", "hold", act="run", s=.72, y=1228, look=[.6, 0])], [I("treadmill", 540, 1200, 1.1, t="3.7%")], [tx("RUNNING TO STAND STILL", 440, size=70)])),
 (s, "Who taught this kid subtraction?", kit("lobby", [S(540, "angry", [[0, "hips"], [.4, "shrug"]], s=1.15, y=G+250)], [], [], tint="#5A0F2E")),
 (d, "Compare your savings rate to inflation. If it's lower, your money buys less every year.", tip("THE CHECK", [["Savings rate", "?%"], ["Inflation", "3.7%", "r"], ["Winner?", "?"]], "TRY THIS!")),
 (d, "What price jump shocked you most? Follow for more!", cta("WHAT PRICE|SHOCKED YOU?", "mall", "float")),
], "He adds $37 to every $1,000 you spend, and never breaks a window 🥷 What price jump shocked you most? 👇 #inflation #costofliving #personalfinance #moneytok #financetok",
 "The thief who never breaks in #shorts", "How inflation shrinks what your money buys.", ["inflation", "cost of living", "savings", "personal finance", "CPI"],
 ["U.S. Bureau of Labor Statistics, CPI for November 2026 (released Dec 10, 2026): all items up 3.7% over 12 months. https://www.bls.gov/news.release/archives/cpi_12102026.htm", "Math: $1,000 x 1.037 = $1,037. This is an average; your own prices differ."])

# 016
ep("car-loan", "\"I can lower that *payment*\"", "money", [
 (s, "$3,834. That's my bonus when you ask for a lower car payment.", kit("lot", [S(300, "evil", [[0, "hat"], [.5, "right"]])], [I("car", 740, 1130, .95)], [big("$3,834"), sub("EXTRA INTEREST", 640)], [fx("coins", x=740, y=900, at=.45)])),
 (s, "The car is $30,000. You say, that monthly payment's too high.", kit("lot", [D(280, "worried", "shrug", s=.72), S(860, "smirk", "rub", s=.7, look=[-.8, 0])], [I("tag", 560, 640, 1.1, t="$30,000")], [])),
 (s, "No problem! I don't cut the price. I just stretch the loan.", kit("lot", [S(300, "happy", "up", act="laugh")], [I("calendar", 740, 800, 1.1, m="MONTHS", t="48", out=.5), I("calendar", 740, 800, 1.35, m="MONTHS", t="84", at=.5, wob=.8)], [tx("4 YEARS", 470, size=100, out=.5), tx("7 YEARS!", 470, size=120, at=.5, c=GOLD)])),
 (s, "Your payment drops from $725 to $460. You hug me. People always hug me.", kit("lobby", [S(620, [[0, "smirk"], [.55, "evil"]], "reach", s=.75, look=[-.4, 0]), D(400, "happy", "reach", s=.7, lean=8, look=[.5, 0])], [], [pill("$725 A MONTH", 430, bg="#6A6482"), pill("$460 A MONTH", 555, bg=GREEN, at=.35)], tint="#123A5A")),
 (s, "But now you pay $8,652 in interest, instead of $4,818.", bars("office", [["4 YEARS", "$4,818", 260, GREEN, dict(at=.3)], ["7 YEARS", "$8,652", 470, RED, dict(at=.05)]], [S(890, "evil", "upL", s=.6)], cx=380, note="Example: $30,000 at 7.5%, fixed rate")),
 (d, "Hold on. The lower payment costs me more?", kit("lot", [D(540, [[0, "shock"], [.5, "angry"]], [[0, "cheeks"], [.5, "hips"]], s=.95, y=G+90)], [], [tx("WAIT A MINUTE...", 440, size=90)])),
 (d, "Ask for the total cost, not just the monthly.", tip("ASK THESE", [["Total price?", ""], ["Rate?", ""], ["How long?", ""], ["Total interest?", "", "g"]], "NOPE!")),
 (d, "How long is your car loan? Follow for more!", cta("HOW LONG IS|YOUR CAR LOAN?", "miami", "fall")),
], "\"I can lower that payment\" cost him $3,834 🚗 How long is your car loan? 👇 #carloan #carbuying #personalfinance #moneytips #financetok",
 "\"I can lower that car payment\" #shorts", "How stretching a car loan lowers the payment and raises the total cost.", ["car loan", "auto loan", "car buying", "personal finance", "interest"],
 ["Math: $30,000 at 7.5% fixed. 48 months = $725.37/mo, $4,818 interest. 84 months = $460.15/mo, $8,652 interest. Difference $3,834.", "Rate context: Federal Reserve G.19 (Dec 7, 2026): new-car loans at banks 7.54% for 60 months and 7.17% for 72 months in August 2026. https://www.federalreserve.gov/releases/g19/current/", "Real lenders may charge a different rate for a longer loan."])

# 017
ep("roth-vs-traditional", "Pay me now or pay me *later*", "money", [
 (s, "$7,500 says you can't answer this. Pay me now, or pay me later?", kit("show", [S(540, "smirk", [[0, "hat"], [.4, "shrug"]], s=.7)], [I("door", 190, 1010, .8, t="1", c=BLUE), I("door", 890, 1010, .8, t="2", c=RED)], [big("$7,500"), sub("THE IRA GAME SHOW", 625)], [fx("spark")])),
 (s, "Door one, the traditional IRA. You may get a tax break today!", kit("show", [S(300, "happy", "right", s=.72, look=[.7, 0])], [I("door", 760, 930, 1, t="1", c=BLUE, open=.35, inside="TAX BREAK", in2="MAYBE TODAY")], [tx("TRADITIONAL", 440, size=96)], [fx("coins", x=760, y=800, at=.4)])),
 (s, "But when you retire and take it out? Ta-da! I'm waiting, with a tax bill.", kit("show", [S(700, "evil", "give", s=.72, at=.4, **{"in": "drop"}, flip=True, hold=dict(p="paper", s=.5, title="TAX BILL"), look=[-.7, 0]), D(270, [[0, "happy"], [.45, "shock"]], [[0, "hips"], [.45, "up"]], s=.7)], [I("egg", 270, 560, .7, t="IRA", bob=1)], [], punch=[.42])),
 (s, "Door two, the Roth IRA. You pay the tax first. No break today.", kit("show", [S(290, "smirk", "right", s=.72, look=[.7, 0])], [I("door", 760, 930, 1, t="2", c=RED, open=.35, inside="PAY NOW", in2="NO BREAK TODAY")], [tx("ROTH", 440, size=110)])),
 (d, "And later?", kit("show", [D(540, "neutral", "think", s=1.0, y=G+120, look=[.4, -.3])], [], [tx("AND LATER?", 440, size=100)])),
 (s, "Later, qualified withdrawals are tax-free. I get nothing. I hate door two!", kit("show", [S(400, "angry", "cheeks", s=.8, act="shake", sweat=True)], [I("egg", 820, 960, .95, t="$0 TAX", bob=1)], [tx("TAX-FREE LATER", 450, size=90, c=MINT)])),
 (d, "For 2027, most people under 50 can put in up to $7,500 total, and Roth has income limits.", tip("IRA 2027", [["Under 50", "$7,500", "g"], ["Roth", "limits"], ["Both?", "1 total"]], "RULES!", note="IRS IR-2026-136, Nov 12, 2026")),
 (d, "Door one or door two? Follow for more!", cta("DOOR 1 OR|DOOR 2?", "show", "fall")),
], "Pay taxes now or pay taxes later? 🚪🚪 Door 1 or door 2? 👇 #rothira #ira #retirement #personalfinance #financetok",
 "Roth or traditional: pay me now or later? #shorts", "Roth vs traditional IRA, explained as a game show.", ["roth ira", "traditional ira", "retirement", "personal finance", "taxes"],
 ["IRS IR-2026-136 (Nov 12, 2026): IRA limit stays $7,500 for 2027; Roth contributions phase out by income. https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500", "Traditional contributions may be deductible (depends on income and workplace plans) and withdrawals are generally taxed. Roth contributions are after tax and qualified withdrawals are tax-free (generally age 59 1/2 and 5 years). The limit is shared across all your IRAs and can't be more than your earned income."])

# 018
ep("subscriptions", "The *free* trial trap", "money", [
 (s, "$960 a year. From you. And you don't even remember signing up.", kit("office", [S(320, "evil", [[0, "rub"], [.5, "right"]])], [I("phone", 790, 900, .8, r=5, title="AUTO-PAY", rows=[["Movies", "$16", "r"], ["Music", "$16", "r"], ["Fitness", "$16", "r"], ["Zen Dogs", "$16", "r"]])], [big("$960"), sub("A YEAR, ON AUTOPILOT", 625)])),
 (s, "It starts with a free trial. Free! I just need your card.", kit("mall", [S(780, "happy", "give", s=.74, flip=True, look=[-.7, 0], hold=dict(p="sign", s=.45, t="FREE!", w=320, c=GREEN)), D(290, "happy", "give", s=.7, hold=dict(p="card", s=.45), look=[.7, 0])], [], [bub("FREE*", 740, 470, size=110, c=GREEN, tail=20), sub("*for 7 days", 620, x=740, at=.5, size=36)])),
 (s, "Then on day eight, I take $16. You won't notice.", kit("roof", [S(320, "evil", [[0, "shh"], [.45, "up"]])], [I("calendar", 760, 860, 1.15, t="8", m="DAY")], [big("$16", 500, at=.4)], [fx("coins", x=760, y=700, at=.4)], punch=[.4])),
 (s, "Five of those is $80 a month. That's $960 a year.", board([["1 subscription", "$16"], ["5 subscriptions", "$80/mo", "r"], ["x 12 months", ""]], "$960", "A YEAR", note="Example prices")),
 (d, "I haven't opened this one since summer!", kit("home", [D(330, "shock", "right", look=[.7, 0])], [I("phone", 760, 850, 1, r=5, title="ZEN DOGS", rows=[["Last used", "JULY", "r"], ["Still paying", "$16", "r"]])], [tx("MEDITATION FOR DOGS?!", 420, size=74, at=.2)])),
 (s, "No, keep it! What if your dog gets stressed?", kit("roof", [S(540, "worried", [[0, "reach"], [.5, "cheeks"]], s=1.05, y=G+170, sweat=True)], [I("bill", 170, 700, 1, bob=1, wob=1), I("bill", 910, 640, 1, bob=1, wob=1)], [])),
 (d, "Search your card statement for repeat charges, and set a reminder before every trial ends.", tip("DO THIS", [["Find repeats", "1"], ["Cancel extras", "2", "r"], ["Trial alarm", "3", "g"]], "GOT YOU!")),
 (d, "How many subscriptions are you paying for? Follow for more!", cta("HOW MANY DO|YOU PAY FOR?", "sunset", "cry")),
], "Free trial. Day 8. Surprise. 💸 How many subscriptions are you paying for? 👇 #subscriptions #freetrial #budgeting #personalfinance #moneytok",
 "The free trial trap #shorts", "How small subscriptions add up.", ["subscriptions", "free trial", "budgeting", "personal finance", "save money"],
 ["Math with example prices: 5 subscriptions x $16 = $80 a month; $80 x 12 = $960 a year. The apps shown are made up."])

# 019
ep("gym-membership", "The gym loves it when you *don't* go", "money", [
 (s, "$17 a visit. For a gym you could've used for $10.", kit("gym", [S(320, "evil", [[0, "hips"], [.5, "right"]])], [I("dumbbell", 770, 1020, .95, bob=.8)], [big("$17"), sub("PER VISIT · INSTEAD OF $10", 640)], [fx("spark")])),
 (s, "Happy New Year! Sign here. You're coming every day, right?", kit("gym", [S(800, "happy", "give", s=.74, flip=True, look=[-.7, 0], hold=dict(p="paper", s=.5, title="SIGN UP")), D(300, "happy", "up", s=.72, act="hop")], [], [tx("NEW YEAR, NEW YOU!", 440, size=84, c=GOLD)], [fx("spark")])),
 (d, "Every single day!", kit("gym", [D(480, "happy", "hold", act="run", s=.75, y=1228)], [I("treadmill", 540, 1200, 1.1, t="DAY 1")], [tx("EVERY. SINGLE. DAY.", 440, size=84)])),
 (s, "Economists tracked thousands of gym members. The monthly ones showed up about 4 times a month.", grid("gym", 30, 4, [S(900, "smirk", "upL", s=.52, y=G+40)], [tx("4 VISITS A MONTH", 420, size=88), sub("OUT OF 30 DAYS", 495, c=GOLD)], cols=10, gs=.72, gy=640, rg=130, gx=460, hc=GREEN, note="DellaVigna & Malmendier, American Economic Review, 2006")),
 (s, "On a plan over $70 a month, that's more than $17 a visit. The ten-visit pass? $10 each.", bars("gym", [["MONTHLY", "$17+", 470, RED, dict(at=.12)], ["PASS", "$10", 270, GREEN, dict(at=.62)]], [S(890, "worried", "shh", s=.6)], cx=380, note="Study of 3 U.S. health clubs")),
 (s, "My best customer? The one I never see.", kit("roof", [S(540, "evil", [[0, "hat"], [.4, "up"]], s=.8, y=1130)], [I("pile", 540, 1190, 1.1, front=False)], [tx("ZZZ...", 460, size=100, at=.4)], [fx("rain", n=10)])),
 (d, "Divide the monthly fee by the visits you really make. That's your price.", tip("REAL PRICE", [["Fee", "$70"], ["Visits", "4"], ["Each visit", "$17.50", "r"]], "DO THE MATH!")),
 (d, "How many times did you go last month? Be honest! Follow for more!", cta("HOW MANY TIMES|LAST MONTH?", "gym", "hop")),
], "The gym's favorite customer is the one who never shows up 🏋️ How many times did you go last month? Be honest 👇 #gym #newyear #gymmembership #personalfinance #moneytok",
 "The gym loves it when you don't go #shorts", "What economists found about monthly gym memberships.", ["gym membership", "new year", "personal finance", "money tips", "behavioral economics"],
 ["DellaVigna & Malmendier, 'Paying Not to Go to the Gym', American Economic Review 96(3), 2006: members on monthly contracts over $70 went 4.3 times a month on average and paid more than $17 per expected visit, when a 10-visit pass cost $10 per visit. Three U.S. clubs. https://eml.berkeley.edu/~ulrike/Papers/gym.pdf", "Example math: $70 / 4 visits = $17.50"])

# 020
ep("buy-now-pay-later", "Four *tiny* payments", "money", [
 (s, "$25. Who can't afford $25? That's how I got you.", kit("mall", [S(320, "evil", [[0, "give"], [.5, "rub"]])], [I("tag", 770, 920, 1, t="$25", sub="TODAY ONLY", wob=1)], [big("$25"), sub("JUST FOUR TINY PAYMENTS", 640)])),
 (s, "A $100 jacket? No, no, no. Four tiny payments of $25!", kit("mall", [S(260, "happy", "right", s=.7, look=[.7, 0])], [I("jacket", 740, 990, 1.05), *[I("tag", 260 + i * 190, 520, .5, t="$25", at=.35 + i * .13, wob=1) for i in range(4)]], [])),
 (s, "Then shoes. Then headphones. Then a blender. All tiny!", kit("mall", [D(540, [[0, "happy"], [.6, "worried"]], "hold", s=.75)], [I("jacket", 200, 1060, .6), I("shoe", 850, 1090, .75, at=.12, **{"in": "top"}), I("headphones", 210, 720, .75, at=.4, **{"in": "top"}), I("blender", 870, 740, .8, at=.7, **{"in": "top"})], [tx("TINY! TINY! TINY!", 440, size=90, c=GOLD)])),
 (s, "Now four plans come due in the same week. That's $100 anyway.", kit("lobby", [D(330, "shock", "cheeks", s=.72, sweat=True), S(860, "evil", "upL", s=.62)], [I("boulder", 560, 640, .75, t="$100")], [tx("4 x $25", 420, size=100)], tint="#5A0F2E")),
 (s, "The Consumer Bureau found 63% of borrowers stacked more than one loan at the same time.", grid("office", 20, 13, [S(910, "evil", "rub", s=.5, y=G+40)], [tx("63% STACKED LOANS", 420, size=84), sub("AT SOME POINT IN THE YEAR", 495, c=GOLD)], cols=10, gs=.75, gy=640, note="CFPB, January 2025 report (2022 data)")),
 (d, "So I should count the whole price, not the tiny one?", kit("mall", [D(330, "happy", [[0, "think"], [.4, "right"]], look=[.7, 0])], [I("tag", 760, 800, 1, t="$25", old=True, out=.5), I("tag", 760, 800, 1.2, t="$100", at=.5)], [])),
 (s, "Stop doing math in my store!", kit("mall", [S(540, "angry", "up", s=1.05, y=G+170, act="shake")], [], [], z1=1.12)),
 (d, "What's the most plans you've had at once? Follow for more!", cta("MOST PLANS YOU|HAD AT ONCE?", "mall", "peek")),
], "\"It's only $25\" 🛍️ What's the most pay-later plans you've had at once? 👇 #buynowpaylater #bnpl #shopping #personalfinance #moneytok",
 "Four tiny payments #shorts", "How buy now, pay later plans stack up.", ["buy now pay later", "BNPL", "shopping", "budgeting", "personal finance"],
 ["CFPB, 'Consumer Use of Buy Now, Pay Later and Other Unsecured Debt' (Jan 2025): about 63% of BNPL borrowers had multiple simultaneous loans at some point during 2022. https://files.consumerfinance.gov/f/documents/cfpb_BNPL_Report_2025_01.pdf", "Example math: 4 x $25 = $100 per item; 4 plans x $25 due the same week = $100"])

# 021
ep("powerball-odds", "1 in *292 million*", "money", [
 (s, "1 in 292 million. Those are your odds, and I still sold you the ticket.", kit("show", [S(300, "evil", [[0, "hat"], [.5, "right"]])], [I("ticket", 750, 960, .85, wob=1, t="JACKPOT")], [big("1 IN 292M"), sub("JACKPOT ODDS", 625)], [fx("spark")])),
 (s, "Pick 5 numbers out of 69, then one out of 26. How hard could it be?", kit("show", [S(240, "smirk", "right", s=.68, look=[.7, 0])], [I("slot", 720, 860, 1, res=["5", "OF", "69"][:3])], [pill("5 OUT OF 69", 420, bg=BLUE, x=380), pill("1 OUT OF 26", 420, x=780, at=.45)])),
 (s, "This hard. 292,201,338 different tickets. One hits the jackpot.", board([["5 of 69", "11,238,513"], ["Power number", "x 26"]], "292,201,338", "POSSIBLE TICKETS", note="Combinations: C(69,5) x 26")),
 (d, "What if I bought one every second?", kit("shop", [D(400, "happy", "up", act="run", s=.75)], [*[I("ticket", 860, 1000 - i * 90, .5, at=i * .13, r=(-1) ** i * 5) for i in range(6)], I("clock", 850, 500, .7)], [])),
 (s, "It'd take you over 9 years to cover them all. I'll bring snacks.", kit("shop", [S(280, "happy", "hold", s=.7, act="laugh")], [I("calendar", 740, 850, 1.2, m="YEAR 9", roll=True), I("fries", 280, 1010, .5, front=True)], [big("9+ YEARS", 500)], note="292,201,338 seconds = 9.3 years")),
 (s, "Meanwhile, $10 a week is $520 a year. Every year. To me.", kit("lobby", [S(540, "evil", [[0, "rub"], [.5, "up"]], y=1150, s=.7)], [I("pile", 540, 1200, 1.05)], [big("$520", 500), sub("A YEAR IN TICKETS", 610)], [fx("rain", n=12, at=.3)])),
 (d, "Play for fun if you want. Just don't call it a plan.", tip("THE PLAN", [["Lottery", "NO", "r"], ["Budget", "YES", "g"], ["Savings", "YES", "g"]], "REAL TALK!")),
 (d, "What would you do first with the jackpot? Follow for more!", cta("FIRST THING|YOU'D BUY?", "miami", "float")),
], "Buying one ticket every second would take 9 years to cover them all 🎟️ What would you do first with the jackpot? 👇 #powerball #lottery #odds #personalfinance #moneytok",
 "1 in 292 million #shorts", "The math behind Powerball-style jackpot odds.", ["powerball", "lottery odds", "math", "personal finance", "money"],
 ["Math: Powerball picks 5 of 69 numbers plus 1 of 26. C(69,5) = 11,238,513; x 26 = 292,201,338 combinations", "Math: 292,201,338 seconds / 31,557,600 per year = 9.3 years; $10 x 52 weeks = $520", "Not affiliated with any lottery. If gambling stops being fun, call 1-800-GAMBLER."])

# 022
ep("tax-refund", "Thanks for the *free* loan", "money", [
 (s, "$3,366. That's the average tax refund, and people thank me for it!", kit("tax", [S(320, "happy", [[0, "hat"], [.5, "give"]])], [I("envelope", 780, 930, .95, t="REFUND", wob=1)], [big("$3,366"), sub("AVERAGE REFUND, 2026", 640)], [fx("spark")])),
 (s, "Here's my trick. All year long, I hold a little extra from every paycheck.", kit("office", [S(800, "evil", "reach", s=.72, look=[-.7, 0]), D(240, "neutral", "giveL", s=.62)], [I("check", 260, 560, .5, bites=1)], [], [fx("suck", a=[260, 620], b=[800, 850])])),
 (s, "I keep it for months, and I usually pay you zero interest.", kit("home", [S(330, "smirk", "hips", s=.75)], [I("sack", 780, 1090, 1.05, t="YOURS")], [big("0%", 500), sub("INTEREST TO YOU", 610)])),
 (s, "Then in spring I hand it back, and you throw a party!", kit("miami", [D(330, "happy", "up", act="hop", s=.75), S(820, "smirk", "give", s=.7, flip=True, look=[-.7, 0], hold=dict(p="bill", n=4, s=.6))], [], [tx("FREE MONEY!!!", 450, size=110, c=GOLD)], [fx("rain", n=16)])),
 (d, "Wait... that was my money?", kit("miami", [D(540, [[0, "happy"], [.4, "shock"]], [[0, "up"], [.4, "cheeks"]], s=1.05, y=G+150)], [], [tx("HOLD ON...", 440, size=100, at=.4)], punch=[.4])),
 (s, "Keep this between us. $3,366 is about $280 a month you could've had all year.", board([["Refund", "$3,366"], ["Months", "÷ 12"]], "$280", "A MONTH", good=True, m="worried", char=dict(p="shh"), note="IRS filing season statistics through Oct 16, 2026")),
 (d, "Too big a refund? You can update your W-4 at work. Some people like the forced savings, and that's fine too.", tip("YOUR CALL", [["Big refund", "later"], ["Bigger checks", "now", "g"], ["Form", "W-4"]], "IT'S YOURS!")),
 (d, "Big refund, or bigger paychecks? Follow for more!", cta("BIG REFUND OR|BIGGER CHECKS?", "tax", "sneak")),
], "You threw a party for your own money 🎉 Big refund or bigger paychecks? 👇 #taxrefund #taxes #paycheck #personalfinance #financetok",
 "Thanks for the free loan (your tax refund) #shorts", "What a tax refund really is.", ["tax refund", "taxes", "W-4", "paycheck", "personal finance"],
 ["IRS filing season statistics, week ending Oct 16, 2026: average refund $3,366. https://www.irs.gov/newsroom/filing-season-statistics-for-week-ending-oct-16-2026", "Math: $3,366 / 12 = $280.50 a month", "Some refunds include refundable credits, not just extra withholding. The IRS can owe interest when it pays a refund late."])

# 023
ep("title-loan", "Nice car. *My* car.", "money", [
 (s, "1 in 5. That's how many title loan borrowers lose their car to a guy like me.", kit("roof", [S(290, "evil", [[0, "rub"], [.5, "right"]])], [I("car", 740, 1130, .9, t="SOLD", c="#EF6A3B")], [big("1 IN 5"), sub("LOSE THE CAR", 640)], note="CFPB, 2016: single-payment auto title loans")),
 (s, "Need $700 fast? Just hand me the title to your car.", kit("lot", [S(800, "smirk", "give", flip=True, s=.74, look=[-.7, 0], hold=dict(p="bill", n=4, s=.6)), D(280, "worried", "give", s=.7, hold=dict(p="paper", s=.45, title="CAR TITLE"), look=[.7, 0])], [], [tx("$700 CASH NOW!", 460, size=100, c=GOLD)])),
 (s, "I charge about 25% a month. Sounds small, doesn't it?", kit("roof", [S(540, "smirk", [[0, "shrug"], [.5, "shh"]], s=1.0, y=G+130)], [], [big("25%", 480)])),
 (s, "That's $175 every month, just to borrow $700. About 300% a year!", board([["You borrow", "$700"], ["Fee, 1 month", "$175", "r"], ["x 12 months", ""]], "300%", "APR", note="CFPB: typical title loan about $700 at about 300% APR")),
 (s, "Can't pay it all back? Roll it over! Most people do.", kit("street", [D(480, "worried", "hold", act="run", s=.72, y=1228, sweat=True)], [I("treadmill", 540, 1200, 1.1, t="+$175")], [tx("AGAIN! AGAIN! AGAIN!", 440, size=84, c=GOLD)], note="CFPB: more than 4 in 5 loans aren't repaid in a single payment")),
 (d, "And if I miss a payment?", kit("street", [D(540, "worried", "shrug", s=1.0, y=G+130)], [], [tx("AND IF I MISS?", 440, size=96)])),
 (s, "Beep beep! Nice car. I mean, my nice car!", kit("street", [D(180, "shock", "up", s=.62, look=[.8, 0]), S(870, "evil", "up", s=.5, y=1018, to=[1360, 1018], t=[.5, 1], lin=True)], [I("car", 420, 1120, .8, to=[900, 1090], t=[.5, 1], lin=True, c="#EF6A3B"), I("tow", 800, 1130, .85, to=[1290, 1130], t=[.5, 1], lin=True)], [tx("BEEP BEEP!", 460, size=120, c=GOLD)])),
 (d, "Ask a credit union, or ask for a payment plan first. Would you risk your car for $700? Follow for more!", cta("RISK YOUR CAR|FOR $700?", "street", "cry")),
], "Borrow $700. Lose the car. 🚗💨 Would you risk it? 👇 #titleloan #debt #carloan #personalfinance #moneytok",
 "Nice car. My car. (title loans) #shorts", "How auto title loans work and what they cost.", ["title loan", "auto title loan", "debt", "APR", "personal finance"],
 ["CFPB (May 2016): one in five single-payment auto title loan borrowers have their vehicle seized; typical loan about $700 at about 300% APR; more than four in five loans are not repaid in a single payment. Loans studied were from 2010-2013. https://www.consumerfinance.gov/about-us/newsroom/cfpb-finds-one-five-auto-title-loan-borrowers-have-vehicle-seized-failing-repay-debt/", "Math: 300% / 12 = 25% a month; 25% x $700 = $175"])

# 024
ep("mcdonalds-rent", "McDonald's biggest *secret* isn't food", "company", [
 (s, "$10.4 billion. That's not burgers. That's rent.", kit("shop", [S(310, "evil", [[0, "hat"], [.5, "right"]])], [I("house", 770, 1080, .95, t="RENT")], [big("$10.4B"), sub("MCDONALD'S RENT INCOME, 2025", 640)], [fx("spark")])),
 (s, "You thought this was about the fries? Cute.", kit("shop", [S(330, "smirk", "hips")], [I("fries", 760, 950, 1.1, bob=1)], [])),
 (s, "Most McDonald's are run by franchise owners. And a lot of them pay McDonald's rent.", kit("street", [D(300, "neutral", "giveL", s=.7, hold=dict(p="bill", n=3, s=.6), look=[.7, 0]), S(820, "happy", "reach", s=.7, look=[-.7, 0])], [I("burger", 300, 580, .6)], [pill("FRANCHISE OWNER", 440, x=300, bg=GREEN, size=40), pill("LANDLORD", 440, x=810, bg=PUR)], [fx("suck", a=[380, 900], b=[800, 850], at=.35)])),
 (s, "They sell the burgers. They pay the rent. Plus a cut of every sale.", kit("shop", [S(250, "happy", "right", s=.68, look=[.7, 0])], [I("burger", 720, 880, 1.2, wob=.6)], [pill("RENT", 470, x=480, at=.4, r=-5), pill("+ ROYALTIES", 470, x=790, at=.65, bg=GREEN, r=4)])),
 (s, "In 2025, that was $10.4 billion in rent, and $6 billion in royalties.", bars("office", [["RENT", "$10.4B", 480, GOLD, dict(at=.08)], ["ROYALTIES", "$6B", 278, GREEN, dict(at=.5)]], [S(890, "evil", "upL", s=.6)], cx=380, note="McDonald's 2025 annual report (10-K)")),
 (d, "Wait, the restaurant is the tenant?", kit("street", [D(330, "shock", [[0, "think"], [.5, "up"]])], [I("house", 770, 1070, 1, t="LEASE", c="#FFB08A")], [tx("WAIT...", 450, size=110)])),
 (s, "Would you like fries with that lease?", kit("shop", [S(540, "evil", "hold", s=1.0, y=G+130, hold=dict(p="paper", s=.55, title="LEASE", dy=-60))], [I("fries", 230, 930, .8, wob=1)], [])),
 (d, "Which company should we decode next? Follow for more!", cta("WHO SHOULD WE|DECODE NEXT?", "miami", "peek")),
], "McDonald's made $10.4 BILLION in rent 🍔🏠 Which company should we decode next? 👇 #mcdonalds #business #howcompaniesmakemoney #realestate #moneytok",
 "McDonald's biggest secret isn't food #shorts", "How McDonald's makes money from rent and royalties.", ["mcdonalds", "business model", "franchise", "real estate", "how companies make money"],
 ["McDonald's Corporation FY2025 Form 10-K, Franchise Arrangements note: rents $10,442 million, royalties $6,018 million, as compiled at https://www.crowdfundedwealth.com/articles/how-mcdonalds-makes-money-real-estate-10-k; franchised revenue $16,548 million matches https://app.edgar.tools/companies/MCD", "Not every franchise pays rent: 22,570 of 45,356 restaurants were conventional franchises at the end of 2025; the other franchised restaurants pay royalties only. Not affiliated with McDonald's."])

# 025
ep("401k-cash-out", "Congrats on the new *job!*", "money", [
 (s, "$3,200. That's what cashing out a $10,000 401(k) can cost you.", kit("office", [S(310, "evil", [[0, "rub"], [.5, "right"]])], [I("egg", 770, 1000, .95, wob=1)], [big("$3,200"), sub("GONE FROM $10,000", 640)])),
 (s, "New job? Congrats! Forget the boring paperwork. Take the cash!", kit("office", [S(780, "happy", "up", s=.74, look=[-.6, 0], act="laugh"), D(290, "happy", "hold", s=.7)], [I("briefcase", 300, 1010, .6, front=True)], [bub("TAKE THE CASH!", 640, 460, size=84, c=GREEN, tail=40)])),
 (s, "Under 59 and a half? That's usually an extra 10% tax. $1,000. Poof!", kit("show", [S(280, "evil", [[0, "right"], [.55, "up"]], s=.72)], [I("bill", 760, 900, 2, n=5, out=.6)], [big("-$1,000", 500, at=.6, fill="url(#redg)", side="#5A0714"), pill("10% EXTRA TAX", 640, at=.2)], [fx("coins", x=760, y=900, at=.6, n=22)], punch=[.6])),
 (s, "Then regular income tax. In the 22% bracket, that's $2,200. Gone!", kit("tax", [S(800, "evil", [[0, "left"], [.6, "up"]], s=.7)], [I("bill", 320, 940, 2.1, n=6, out=.65)], [big("-$2,200", 500, at=.65, fill="url(#redg)", side="#5A0714"), pill("INCOME TAX", 640, at=.1, bg=BLUE)], [fx("coins", x=320, y=940, at=.65, n=22)], punch=[.65])),
 (d, "What if I move it straight into my new plan, or an IRA?", kit("office", [D(280, "happy", "right", s=.72, look=[.7, 0])], [I("egg", 420, 640, .6, to=[860, 900], t=[.35, .8], arc=220, spin=360), I("jar", 860, 1010, .85, fill=.1, t="NEW PLAN")], [tx("DIRECT ROLLOVER", 440, size=84)])),
 (s, "A direct rollover? No tax today? Get out of my office!", kit("office", [S(540, "angry", "up", s=1.0, y=G+130, act="shake", sweat=True)], [], [tx("OUT! OUT! OUT!", 430, size=110, c=GOLD)], z1=1.12)),
 (d, "Ask the new plan how to do a direct rollover.", tip("LEAVING A JOB", [["Cash out", "-32%", "r"], ["Leave it", "maybe"], ["Roll over", "0%", "g"]], "WAIT!", note="Example: under 59½, 22% bracket, traditional 401(k)")),
 (d, "Have you ever cashed one out? Follow for more!", cta("EVER CASHED|ONE OUT?", "sunset", "fall")),
], "New job? Don't let him near your old 401(k) 🥚 Ever cashed one out? 👇 #401k #newjob #retirement #personalfinance #financetok",
 "New job? Don't cash out your 401(k) yet #shorts", "What cashing out a 401(k) early can cost, and what a direct rollover does.", ["401k", "rollover", "new job", "retirement", "taxes"],
 ["IRS Topic no. 413 and 558: early distributions before age 59 1/2 generally face a 10% additional tax (exceptions apply, including some for people who leave a job at 55 or later); cash paid to you is subject to 20% mandatory withholding; a direct rollover avoids that withholding. https://www.irs.gov/taxtopics/tc413", "Example math: $10,000, 22% bracket: $1,000 + $2,200 = $3,200. State tax not included. Rolling a traditional 401(k) into a Roth account is taxable."])

# 026
ep("fund-fees", "The *1%* that bought my boat", "money", [
 (s, "$30,000. I took it 1% at a time, and you said thank you.", kit("miami", [S(420, "evil", [[0, "hips"], [.5, "up"]], y=1085, s=.5)], [I("boat", 540, 1130, 1.3, front=True)], [big("$30,000"), sub("LOST TO A SMALL FEE", 625)])),
 (s, "It's just 1% a year. One tiny percent. Who cares?", kit("office", [S(330, "smirk", "give", hold=dict(p="coin", t="1%", s=.5))], [I("paper", 780, 880, 1, title="FINE PRINT")], [])),
 (s, "Say $100,000 grows 4% a year for 20 years.", kit("office", [D(290, "happy", "right", s=.7, look=[.7, 0])], [I("jar", 760, 920, 1.2, fill=.95, t="$100,000", sub="4% A YEAR · 20 YEARS")], [], note="SEC example. Hypothetical, not a prediction")),
 (s, "With a 0.25% fee, you'd end up with about $208,000. With my 1% fee, about $179,000.", bars("office", [["0.25% FEE", "$208,000", 480, GREEN, dict(at=.12)], ["1% FEE", "$179,000", 413, RED, dict(at=.6)]], [S(900, "smirk", "hips", s=.55)], cx=380, note="SEC Office of Investor Education, investor.gov")),
 (d, "That's almost $30,000! From a tiny fee?", kit("home", [D(540, "shock", "cheeks", s=1.05, y=G+150)], [], [tx("$29,000?!", 440, size=130, c=GOLD)])),
 (s, "Oh look! A distraction!", kit("miami", [S(540, "happy", "right", s=.75, to=[1400], t=[.55, 1], lin=True, stride=True)], [I("plane", 780, 560, .7, to=[200, 470], t=[0, 1], lin=True)], [])),
 (d, "Look up the expense ratio on your funds. It's listed right on the fund's page.", tip("CHECK IT", [["Expense ratio", "?%"], ["Advisor fee", "?%"], ["Both count", "!", "r"]], "GOTCHA!")),
 (d, "Do you know what you pay? Follow for more!", cta("DO YOU KNOW|WHAT YOU PAY?", "miami", "float")),
], "A 1% fee doesn't sound like much. Then he bought a boat 🛥️ Do you know what your funds charge? 👇 #investing #fees #retirement #personalfinance #financetok",
 "The 1% fee that bought his boat #shorts", "How small ongoing investment fees add up, using the SEC's own example.", ["investment fees", "expense ratio", "investing basics", "retirement", "personal finance"],
 ["SEC Investor Bulletin, 'How Fees and Expenses Affect Your Investment Portfolio': $100,000 growing 4% a year for 20 years is about $208,000 with a 0.25% annual fee and about $179,000 with a 1% fee, a gap of nearly $30,000. Hypothetical. https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/updated"])

# 027
ep("mortgage-interest", "Welcome to *my* house", "money", [
 (s, "$1,625. That's my cut of your first house payment. You keep $271.", kit("street", [S(290, "evil", [[0, "hat"], [.5, "right"]])], [I("house", 780, 1070, 1)], [big("$1,625"), sub("INTEREST, MONTH ONE", 640)])),
 (s, "Welcome home! Well, welcome to my home. You're visiting.", kit("home", [S(770, "happy", "shrug", s=.76, look=[-.5, 0]), D(280, "neutral", "hold", s=.7, look=[.6, 0])], [], [bub("MI CASA!", 760, 450, size=100, tail=10)], a="#6A5BC0", b="#C9B8FF")),
 (s, "Borrow $300,000 at 6.5% for 30 years. You pay $1,896 a month.", board([["Loan", "$300,000"], ["Rate", "6.5%"], ["Years", "30"]], "$1,896", "A MONTH", note="Example loan. Principal and interest only")),
 (s, "Month one, $1,625 goes to interest. Only $271 pays down the house.", bars("lobby", [["INTEREST", "$1,625", 480, RED, dict(at=.12)], ["THE HOUSE", "$271", 80, GREEN, dict(at=.55)]], [S(890, "evil", "rub", s=.6)], cx=380, tint="#5A0F2E")),
 (s, "By the end you've paid about $383,000 in interest. More than the loan!", kit("street", [S(540, "happy", "up", y=1130, s=.6, act="laugh")], [I("pile", 540, 1200, 1.1, n=30)], [big("$383,000", 500), sub("IN INTEREST", 610)], [fx("rain", n=14)])),
 (d, "And if I pay an extra $100 a month?", kit("home", [D(330, "happy", [[0, "think"], [.4, "right"]], look=[.6, 0])], [I("jar", 780, 950, 1, fill=.5, t="+$100", sub="A MONTH")], [])),
 (s, "You'd save about $61,000 and finish 4 years early. Why are you like this?", kit("street", [S(330, "worried", "cheeks", s=.78, sweat=True, act="shake")], [I("calendar", 790, 900, 1.05, t="-4", m="YEARS")], [big("$61,000", 490, fill="url(#greeng)", side="#0A4A2C"), sub("SAVED", 600)], note="Extra $100 every month from month one")),
 (d, "Rent or own right now? Follow for more!", cta("RENT OR OWN|RIGHT NOW?", "street", "fall")),
], "First house payment: $1,625 for him, $271 for you 🏠 Rent or own right now? 👇 #mortgage #homebuying #interest #personalfinance #financetok",
 "Welcome to MY house (how mortgages work) #shorts", "Where your first mortgage payments really go.", ["mortgage", "home buying", "amortization", "interest", "personal finance"],
 ["Math, example loan: $300,000, 6.5% fixed, 30 years = $1,896.20 a month. Month 1 interest = $300,000 x 6.5% / 12 = $1,625.00; principal $271.20. Total interest $382,633.", "Math: an extra $100 every month ends the loan in 312 months (4 years early) with $321,638 of interest, about $61,000 less. Taxes, insurance and fees not included."])

# 028
ep("only-4-a-day", "Only *$4* a day", "money", [
 (s, "$4 a day! Less than a coffee! That's how I sell you a $1,460 thing.", kit("show", [S(300, "happy", [[0, "up"], [.5, "right"]], act="laugh")], [I("gadget", 780, 960, 1, wob=1)], [big("$4 A DAY!"), sub("(IT'S $1,460 A YEAR)", 635, at=.55)], [fx("spark")])),
 (s, "Nobody buys a $1,460 gadget. So I chop the price into crumbs.", kit("kitchen", [S(300, "evil", [[0, "upR"], [.3, "give"], [.45, "upR"], [.6, "give"]])], [I("tag", 740, 780, 1.1, t="$1,460", out=.6), *[I("coin", 600 + (i % 4) * 100, 720 + i // 4 * 110, .42, t="$4", at=.6 + i * .02) for i in range(12)]], [tx("CHOP! CHOP!", 460, size=110, c=GOLD)], punch=[.3, .6])),
 (s, "$1,460 a year? Scary. $4 a day? Take my money!", kit("mall", [D(330, [[0, "shock"], [.5, "happy"]], [[0, "cheeks"], [.5, "up"]])], [I("tag", 760, 880, 1.05, t="$1,460", sub="A YEAR", out=.5), I("tag", 760, 880, 1.05, t="$4", sub="A DAY!", c="#D5F7E4", at=.5)], [])),
 (d, "That's the same number!", kit("mall", [D(540, "angry", "hips", s=1.0, y=G+130)], [], [tx("$4 x 365 = $1,460", 440, size=100, c=GOLD)])),
 (s, "Keep it 5 years, and it's $7,300. For a thing that beeps.", board([["1 day", "$4"], ["1 year", "$1,460"], ["x 5 years", ""]], "$7,300", "AND IT BEEPS")),
 (s, "I also do, just $9 a week! That's $468 a year.", kit("show", [S(320, "smirk", "right", s=.74, look=[.7, 0])], [I("sign", 720, 720, 1.1, t="ONLY $9", t2="A WEEK!", wob=1), I("tag", 740, 990, .9, t="$468", sub="A YEAR", at=.55)], [])),
 (d, "Always turn it back into a yearly price.", tip("FLIP IT", [["Per day", "x 365"], ["Per week", "x 52"], ["Per month", "x 12"]], "EASY!")),
 (d, "What only-dollars-a-day deal got you? Follow for more!", cta("WHAT DEAL|GOT YOU?", "show", "hop")),
], "\"Only $4 a day\" = $1,460 a year ☕ Which only-dollars-a-day deal got you? 👇 #marketing #shopping #budgeting #personalfinance #moneytok",
 "Only $4 a day! (do the math) #shorts", "The pricing trick that makes big numbers look small.", ["pricing tricks", "marketing", "budgeting", "personal finance", "shopping"],
 ["Math: $4 x 365 = $1,460; x 5 = $7,300; $9 x 52 = $468. The gadget is made up."])

# 029
ep("price-in-hours", "That phone costs *50 hours*", "money", [
 (s, "50 hours. That's what this phone costs you. I just say $1,000.", kit("mall", [S(300, "smirk", [[0, "hat"], [.5, "right"]])], [I("phone", 780, 900, .75, title="$1,000", rows=[["50 HOURS", "", "r"], ["OF WORK", "", "r"]])], [big("50 HOURS"), sub("OF YOUR LIFE", 625)])),
 (s, "Price tags are my favorite costume. They hide the hours.", kit("show", [S(540, "evil", "hold", s=.8)], [I("tag", 540, 1010, 1.1, t="$1,000", front=True, out=.55), I("clock", 540, 1010, 1, at=.55, front=True)], [])),
 (s, "Make $20 an hour? A $1,000 phone is 50 hours of work. Before taxes!", board([["Phone", "$1,000"], ["Your pay", "÷ $20/hr"]], "50 HOURS", "BEFORE TAXES", note="Example pay: $20 an hour")),
 (s, "A $60 dinner? 3 hours. Those $140 sneakers? 7 hours.", kit("mall", [S(200, "happy", "right", s=.6)], [I("burger", 620, 700, .85), I("shoe", 640, 1030, .95, at=.45)], [pill("3 HOURS", 700, x=880, at=.22), pill("7 HOURS", 1010, x=900, at=.72)])),
 (d, "7 hours? For sneakers I already own in blue?", kit("home", [D(540, "shock", "shrug", s=.8)], [I("shoe", 210, 1130, .8, c="#3D7BE0"), I("shoe", 880, 1130, .8)], [tx("7 HOURS?!", 460, size=120)])),
 (s, "Don't divide! Dividing is bad for business!", kit("mall", [S(540, "worried", "up", s=1.05, y=G+160, act="shake", sweat=True)], [], [], z1=1.12)),
 (d, "Price, divided by your hourly pay. Then decide if it's worth it. Sometimes it is!", tip("WORTH IT?", [["Price", "$"], ["÷ hourly pay", "$"], ["= hours", "?", "g"]], "TRY IT!")),
 (d, "What did you buy that was worth the hours? Follow for more!", cta("WHAT WAS WORTH|THE HOURS?", "miami", "cry")),
], "Stop looking at the price. Look at the hours ⏰ What did you buy that was totally worth it? 👇 #spending #mindfulspending #budgeting #personalfinance #moneytok",
 "That phone costs 50 hours #shorts", "A simple way to see what things really cost you.", ["spending", "budgeting", "hourly pay", "personal finance", "money tips"],
 ["Math at an example wage of $20 an hour, before taxes: $1,000 / $20 = 50 hours; $60 / $20 = 3; $140 / $20 = 7"])

# 030
ep("snowball-vs-avalanche", "Which debt do you *attack* first?", "money", [
 (s, "$724. That's the price of attacking your debts in the wrong order. Or is it wrong?", kit("roof", [S(300, "evil", "rub")], [I("boulder", 760, 980, .95, t="DEBT")], [big("$724"), sub("SNOWBALL VS AVALANCHE", 640)])),
 (s, "Meet my babies. Little debt, $2,000 at 10%. Big debt, $8,000 at 28%.", kit("roof", [S(540, "happy", "reach", s=.7)], [I("boulder", 210, 1080, .55, t="$2,000"), I("boulder", 860, 1000, .95, t="$8,000", at=.45)], [pill("10%", 800, x=210, bg=GREEN), pill("28%", 740, x=860, at=.45)])),
 (d, "I've got $450 a month. Which one goes first?", kit("home", [D(540, "neutral", [[0, "think"], [.5, "shrug"]], s=.85, hold=dict(p="bill", n=4, s=.6))], [], [tx("$450 A MONTH", 460, size=100, c=MINT)])),
 (s, "Snowball. Smallest debt first. Gone in 9 months. Feels amazing!", kit("gym", [D(350, "happy", "up", act="hop", s=.74), S(900, "worried", "cheeks", s=.5)], [I("boulder", 700, 1090, .5, t="$0", out=.6)], [tx("SNOWBALL", 440, size=110, c="#BEE8FF"), pill("FIRST WIN: 9 MONTHS", 570, bg=BLUE, at=.35)], [fx("coins", x=700, y=1090, at=.6)])),
 (s, "Avalanche. Highest rate first. Slower win, but it saves you $724.", bars("roof", [["SNOWBALL", "$3,987", 470, BLUE, dict(at=.08)], ["AVALANCHE", "$3,263", 385, GREEN, dict(at=.4)]], [S(900, "angry", "hips", s=.55)], [tx("TOTAL INTEREST", 440, size=80)], cx=390, note="Example debts, $450 a month, fixed rates")),
 (d, "Okay, one feels better, and one costs less.", kit("home", [D(540, "happy", "reach", s=.8)], [I("sign", 230, 620, .75, t="FEELS GOOD", c=BLUE), I("sign", 850, 620, .75, t="COSTS LESS", c=GREEN)], [])),
 (s, "Or, hear me out. Keep us both forever. We're family!", kit("roof", [S(540, "worried", "reach", s=.8, act="shake")], [I("boulder", 200, 1080, .55, t="HUG"), I("boulder", 880, 1030, .8, t="ME")], [])),
 (d, "Snowball or avalanche? Pick one and tell me why. Follow for more!", cta("SNOWBALL OR|AVALANCHE?", "sunset", "fall")),
], "Snowball ❄️ or avalanche 🏔️? One feels better, one costs less. Which team are you? 👇 #debtfree #debtsnowball #debtavalanche #personalfinance #financetok",
 "Which debt do you attack first? #shorts", "Debt snowball vs debt avalanche with real math.", ["debt snowball", "debt avalanche", "debt free", "personal finance", "credit card debt"],
 ["Math, example debts: $2,000 at 10% (minimum $50) and $8,000 at 28% (minimum $200), paying $450 a month in total, interest compounded monthly.", "Smallest first: first debt gone in month 9, all paid in 32 months, $3,987 interest. Highest rate first: all paid in 30 months, $3,263 interest. Difference $724."])

# 031
ep("airline-points", "Airlines sell *more* than seats", "company", [
 (s, "$8.2 billion. One credit card company paid an airline that. In one year.", kit("airport", [S(290, "evil", [[0, "hat"], [.5, "right"]])], [I("plane", 740, 900, .85, bob=1)], [big("$8.2B"), sub("DELTA, FROM AMERICAN EXPRESS, 2025", 640)])),
 (s, "You thought I just fly planes? Adorable.", kit("airport", [S(540, "smirk", [[0, "hips"], [.5, "fly"]], s=.95, y=G+90, act="float")], [], [])),
 (s, "I print points. The card company buys them from me, and gives them to you when you swipe.", kit("lobby", [S(200, "happy", "up", s=.6), D(890, "happy", "up", s=.6, at=.65)], [I("card", 540, 900, .9, t="POINTS CARD"), *[I("coin", 260, 700, .35, t="PT", to=[840, 760], tw=[.1 * i, .1 * i + .4], at=.1 * i, arc=160, lin=True, out=min(.99, .1 * i + .4)) for i in range(1, 7)]], [tx("AIRLINE", 480, x=200, size=60), tx("CARD", 720, size=60), tx("YOU", 640, x=890, size=60, at=.65)], tint="#123A5A")),
 (s, "In 2025, American Express paid Delta $8.2 billion. Delta's operating profit that year? $5.8 billion.", bars("airport", [["CARD MONEY", "$8.2B", 480, GOLD, dict(at=.1)], ["OP. PROFIT", "$5.8B", 340, GREEN, dict(at=.62)]], [S(900, "evil", "upL", s=.55)], cx=380, note="Delta Air Lines 2025 results, Jan 13, 2026")),
 (d, "Hold on. My groceries are helping pay for an airplane?", kit("kitchen", [D(330, "shock", "right", look=[.7, 0])], [I("cart", 760, 1030, 1.1, t="$84"), I("plane", 760, 600, .55, at=.5, bob=1)], [])),
 (s, "And I decide what a point is worth. Now boarding, group nine!", kit("airport", [S(330, "evil", "call", s=.76)], [I("megaphone", 720, 800, .9), I("tag", 800, 1030, .8, t="1 PT = ?", at=.45, wob=1)], [tx("GROUP NINE!", 450, size=110, at=.55, c=GOLD)])),
 (d, "Points can be great if you pay the card in full. Interest eats them fast.", tip("POINTS RULE", [["Pay in full", "✓", "g"], ["Carry debt", "✗", "r"], ["Check value", "✓", "g"]], "REMEMBER!")),
 (d, "Points or cash back? Follow for more!", cta("POINTS OR|CASH BACK?", "airport", "float")),
], "An airline made $8.2 BILLION from a credit card ✈️💳 Points or cash back? 👇 #airlines #delta #creditcardpoints #business #moneytok",
 "Airlines sell more than seats #shorts", "How airlines make money from credit card points.", ["airlines", "credit card points", "delta", "business model", "how companies make money"],
 ["Delta Air Lines, December quarter and full-year 2025 results (Jan 13, 2026): American Express remuneration up 11% to $8.2 billion; full-year operating income $5.8 billion. Card payments are revenue and operating income is after all costs, so the two aren't the same kind of number. https://ir.delta.com/news/news-details/2026/Delta-Air-Lines-Announces-December-Quarter-and-Full-Year-2025-Financial-Results/default.aspx", "Not affiliated with Delta or American Express."])

# 032
ep("store-credit-card", "Save *15%* today only!", "money", [
 (s, "$30 off today. That's all it costs me to hook you.", kit("mall", [S(290, "evil", [[0, "upR"], [.5, "rub"]], s=.72)], [I("hook", 760, 870, 1.15, bait="$30 OFF")], [big("$30", 500), sub("THE BAIT", 610)])),
 (s, "Want to save 15% today? Just sign up for our store card!", kit("mall", [S(790, "happy", "give", flip=True, s=.74, look=[-.7, 0], hold=dict(p="card", s=.5, t="STORE", c="#FF5C8A")), D(290, "happy", "hold", s=.7, look=[.7, 0])], [I("bag", 290, 1040, .5, front=True)], [bub("15% OFF!", 720, 460, size=110, tail=20)])),
 (s, "On a $200 haul, that's $30 off. You feel like a genius!", kit("show", [D(400, "happy", "up", act="hop", s=.78)], [I("bag", 800, 1070, 1, t="$170")], [tx("GENIUS!", 460, size=130, c=GOLD)], [fx("spark")])),
 (s, "But store cards averaged 31.3% interest in 2024. Regular cards? 25.2%.", bars("mall", [["STORE CARD", "31.3%", 480, RED, dict(at=.1)], ["REGULAR", "25.2%", 386, BLUE, dict(at=.6)]], [S(900, "evil", "upL", s=.55)], cx=380, note="CFPB Consumer Credit Card Market Report, Dec 2025")),
 (s, "Carry that $170 for a year, and I collect over $50. Thanks for the $30!", board([["You saved", "$30", "g"], ["Balance", "$170"], ["1 year at 31.3%", "$53", "r"]], "I WIN", "OVER $50 IN INTEREST", m="evil", note="Simple interest, before any payments")),
 (d, "So the discount only wins if I pay it all off right away?", kit("mall", [D(330, "happy", [[0, "think"], [.4, "right"]], look=[.6, 0])], [I("card", 760, 840, 1, t="PAID", c="#8CFFC1", wob=1)], [])),
 (s, "Security! We've got a reader!", kit("mall", [S(300, "angry", "call", s=.78, act="shake"), D(840, "happy", "hold", s=.6, y=G+20, hold=dict(p="paper", s=.45, title="TERMS"))], [], [tx("SECURITY!", 450, size=130, c=RED)])),
 (d, "Ever said yes at the register? Follow for more!", cta("EVER SAID YES|AT CHECKOUT?", "mall", "sneak")),
], "\"Want to save 15% today?\" 🎣 Ever said yes at the register? 👇 #storecard #creditcard #shopping #personalfinance #moneytok",
 "Save 15% today only! (the store card trap) #shorts", "What a store credit card discount can really cost.", ["store credit card", "retail card", "APR", "shopping", "personal finance"],
 ["CFPB Consumer Credit Card Market Report (Dec 2025): average APR in 2024 was 31.3% for private label (store) cards and 25.2% for general purpose cards. https://files.consumerfinance.gov/f/documents/cfpb_consumer-credit-card-market-report_2025-12.pdf", "Math: 15% of $200 = $30; $170 x 31.3% = $53.21 simple interest over one year, a little more with compounding"])

# 033
ep("social-security-age", "Grandma vs. *Slick*", "money", [
 (s, "$540 a month. That's the gap between claiming early and waiting.", kit("home", [S(300, "evil", [[0, "rub"], [.5, "right"]])], [I("calendar", 780, 960, 1.1, m="AGE", t="62")], [big("$540"), sub("A MONTH: AGE 62 VS 70", 640)], note="On a $1,000 full benefit at 67, born 1960 or later")),
 (s, "Hey, Grandma. You're 62. Grab that Social Security now!", kit("home", [S(300, "smirk", "give", s=.74, look=[.8, 0], hold=dict(p="bill", n=3, s=.6)), D(790, "neutral", "hips", s=.72, fit="gran", look=[-.7, 0])], [], [bub("TAKE IT NOW!", 380, 460, size=84, tail=-30)])),
 (s, "Say your full benefit is $1,000 a month at 67. Claim at 62, and you get $700.", bars("home", [["AGE 62", "$700", 300, RED, dict(at=.6)], ["AGE 67", "$1,000", 430, BLUE, dict(at=.1)]], [S(900, "happy", "upL", s=.55)], cx=380, note="SSA: up to 30% less at 62 for people born 1960 or later")),
 ("gran", "And if I wait until 70?", kit("home", [D(540, "neutral", [[0, "think"], [.5, "hips"]], s=1.0, y=G+110, fit="gran")], [], [tx("AND AT 70?", 440, size=100)])),
 (s, "Then it's $1,240. But who wants more money? Yuck!", bars("home", [["62", "$700", 270, RED, dict(at=0)], ["67", "$1,000", 386, BLUE, dict(at=.0)], ["70", "$1,240", 480, GOLD, dict(at=.15)]], [S(930, "worried", "cheeks", s=.5, sweat=True)], cx=390, note="Delayed credits: 8% a year after 67, up to age 70")),
 ("gran", "Young man, I was doing math before you had a hat.", kit("home", [D(620, "angry", "hips", s=.85, fit="gran", look=[-.6, 0]), S(190, "shock", "cheeks", s=.55, look=[.8, 0], sweat=True)], [], [tx("OOF.", 450, size=130, at=.75, c=GOLD)])),
 (d, "There's no perfect age. Health, work, and savings all matter. Check your own numbers free at SSA.gov.", tip("SSA.GOV", [["Age 62", "less"], ["Age 67", "full"], ["Age 70", "most", "g"]], "FREE CHECK!")),
 (d, "62, 67, or 70? Follow for more!", cta("62, 67|OR 70?", "sunset", "fall")),
], "He tried to rush Grandma. Bad idea 👵 62, 67 or 70? 👇 #socialsecurity #retirement #grandma #personalfinance #financetok",
 "Grandma vs. Slick: when to claim Social Security #shorts", "How claiming age changes a Social Security check.", ["social security", "retirement", "claiming age", "personal finance", "retirement planning"],
 ["SSA: benefits can start at 62 with up to a 30% cut for people whose full retirement age is 67 (born 1960 or later). https://www.ssa.gov/faqs/en/questions/KA-03391.html", "Congressional Research Service R47151: delayed retirement credit of 8% a year up to age 70. https://sgp.fas.org/crs/misc/R47151.pdf", "Math on a $1,000 full benefit: 62 = $700, 67 = $1,000, 70 = $1,240. $1,240 - $700 = $540. Before cost-of-living adjustments. Waiting means fewer checks, so more per month isn't always more in total."])

# 034
ep("imposter-scams", "Hello, this is your *bank*", "money", [
 (s, "$3.5 billion. That's what people reported losing to fakes like me in 2025.", kit("callroom", [S(330, "evil", [[0, "call"], [.6, "rub"]])], [I("phone", 790, 910, .75, title="YOUR BANK?", bad=True, rows=[["ANSWER", "", "g"], ["DECLINE", "", "r"]], shake=True)], [big("$3.5B"), sub("LOST TO IMPOSTER SCAMS, 2025", 635)], note="FTC, 2025 reports")),
 (s, "Hello, this is your bank. There's a problem with your account!", kit("callroom", [S(300, "happy", "call", s=.76), D(850, "worried", "call", s=.62, look=[-.5, 0], sweat=True)], [], [bub("THIS IS YOUR|BANK...", 400, 470, size=76, tail=-30)])),
 (s, "Then I rush you. Act now! Don't hang up! Don't tell anyone!", kit("callroom", [S(540, "evil", "up", s=1.0, y=G+130, act="shake")], [], [pill("ACT NOW!", 420, x=300, r=-5), pill("DON'T HANG UP!", 540, x=740, at=.3, r=4, bg=PUR), pill("TELL NO ONE!", 660, x=300, r=-3, at=.62, bg=BLUE)], punch=[.05, .3, .62])),
 (s, "Then I ask for gift cards, crypto, or a wire. Totally normal bank stuff!", kit("callroom", [S(260, "smirk", "right", s=.72, look=[.7, 0])], [I("card", 740, 620, .8, t="GIFT CARD", c="#FF5C8A"), I("coin", 640, 900, .8, t="₿", at=.35), I("envelope", 850, 1060, .65, t="WIRE", at=.6)], [])),
 (d, "My bank wants... gift cards?", kit("home", [D(540, "smirk", [[0, "call"], [.5, "hips"]], s=1.0, y=G+120)], [], [tx("HMMMM.", 440, size=120)])),
 (d, "Hang up. Then call the number on the back of your card.", tip("DO THIS", [["Hang up", "1", "r"], ["Call the card", "2", "g"], ["Report it", "3", "g"]], "NICE TRY!", note="Report scams at ReportFraud.ftc.gov")),
 (s, "He hung up. Nobody ever hangs up!", kit("callroom", [S(540, "worried", "cheeks", s=.85, sweat=True, act="shake")], [], [tx("CALL ENDED", 460, size=120, c=RED)], [fx("dark", o=.3)])),
 (d, "What's the wildest scam call you've gotten? Follow for more!", cta("WILDEST SCAM|CALL YOU GOT?", "miami", "cry")),
], "\"Hello, this is your bank...\" 📞 What's the wildest scam call you've gotten? 👇 #scamalert #scams #fraud #personalfinance #moneytok",
 "\"Hello, this is your bank\" (it's not) #shorts", "How imposter scams work, and how to end the call.", ["scam alert", "imposter scam", "fraud", "bank scam", "money tips"],
 ["FTC (June 2026): people reported losing $3.5 billion to imposter scams in 2025, the most reported fraud category, with more than 1 million reports. https://www.ftc.gov/news-events/news/press-releases/2026/06/ftc-data-show-people-reported-losing-3-point-5-billion-imposter-scams-2025", "Report fraud at https://reportfraud.ftc.gov"])

# 035
ep("loss-math", "Lose half, gain half. *Even?*", "money", [
 (s, "100%. That's the gain you need after I take just half.", kit("show", [S(310, "evil", [[0, "rub"], [.5, "right"]])], [I("shrinkbill", 770, 920, .75, t="HALF")], [big("100%"), sub("JUST TO GET BACK TO EVEN", 640)])),
 (s, "You start with $1,000. I drop it 50%. Now you've got $500.", kit("lobby", [D(300, [[0, "happy"], [.5, "shock"]], "hold", s=.72), S(860, "evil", "upL", s=.6)], [I("balloon", 560, 780, .9, t="$1,000", out=.5)], [tx("$500", 640, size=170, at=.52, c=RED)], [fx("coins", x=560, y=780, at=.5)], punch=[.5], tint="#5A0F2E")),
 (s, "So it goes up 50%! We're even, right?", kit("show", [S(540, "happy", "shrug", s=.95, y=G+90)], [], [tx("EVEN...", 440, size=100, out=.6), big("RIGHT?", 560, at=.6)])),
 (d, "Right?", kit("show", [D(540, "worried", "shrug", s=1.1, y=G+190)], [], [tx("...RIGHT?", 440, size=110)])),
 (s, "Wrong! 50% of $500 is only $250. You're at $750!", board([["After the drop", "$500", "r"], ["Up 50%", "+$250", "g"]], "$750", "NOT $1,000", m="evil")),
 (s, "Lose 10%, you need 11%. Lose 20%, you need 25%. Lose 50%, you need 100%!", bars("lobby", [["LOSE 10%", "+11%", 90, GREEN, dict(at=.05)], ["LOSE 20%", "+25%", 170, GOLD, dict(at=.33)], ["LOSE 50%", "+100%", 480, RED, dict(at=.62)]], [S(930, "evil", "up", s=.5)], cx=400, note="Gain needed to break even (11.1% rounded)")),
 (d, "The deeper the hole, the steeper the climb.", kit("street", [D(300, "happy", [[0, "right"], [.5, "up"]], s=.85)], [I("shovel", 960, 1080, .9)], [tx("DEEPER HOLE,", 440, size=90), tx("STEEPER CLIMB", 540, size=90, c=GOLD, at=.45)], f=[{"k": "hole", "x": 700}])),
 (d, "Did you get it right? Be honest! Follow for more!", cta("DID YOU GET|IT RIGHT?", "show", "fall")),
], "Lose 50%, gain 50%... are you even? 🤔 Be honest, did you get it right? 👇 #investing #math #stockmarket #personalfinance #financetok",
 "Lose half, gain half. Even? #shorts", "Why losses need bigger gains to break even.", ["investing math", "percentages", "stock market basics", "personal finance", "money math"],
 ["Math: gain needed = loss / (1 - loss). 10% -> 11.1%, 20% -> 25%, 50% -> 100%. $1,000 -> $500 -> $750."])

# 036
ep("trade-in-trap", "Paying for a car you don't *have*", "money", [
 (s, "$5,000. You still owe it, on a car you don't even have anymore.", kit("lot", [S(290, "evil", "rub")], [I("car", 750, 1130, .85, c="#9AA3B8", t="GONE")], [big("$5,000"), sub("FOR A CAR THAT'S GONE", 640)])),
 (s, "Trade it in! Who cares what you still owe?", kit("lot", [S(760, "happy", "up", s=.76, act="laugh"), D(260, "neutral", "think", s=.68)], [], [bub("WHO CARES?!", 620, 460, size=96, tail=40)])),
 (s, "You owe $22,000. The car's worth $17,000. You're $5,000 underwater!", board([["You owe", "$22,000", "r"], ["Car's worth", "$17,000", "g"]], "$5,000", "UNDERWATER", note="Example numbers")),
 (s, "No problem. I'll just hide the $5,000 inside your new loan. Our little secret.", kit("office", [S(300, "smirk", "shh", s=.76)], [I("paper", 780, 880, 1.15, title="NEW LOAN", rows=[["New car", "$30,000"], ["tiny print", "+$5,000", "r"]])], [])),
 (s, "Now you owe $35,000, on a $30,000 car. You're sinking before you leave the lot!", kit("miami", [D(430, "shock", "up", y=1085, s=.58, sweat=True)], [I("boat", 540, 1130, 1.15, t="$35,000", front=True), I("bucket", 890, 1080, .7)], [tx("GLUB GLUB...", 460, size=110, c="#BEE8FF")])),
 (d, "Wait, I'm paying for two cars, and driving one?", kit("lot", [D(540, "angry", "shrug", s=.82)], [I("car", 200, 1150, .55, c="#9AA3B8"), I("car", 880, 1150, .55)], [tx("2 CARS. 1 DRIVEWAY.", 450, size=84)])),
 (d, "Get your loan payoff and the car's value before you trade.", tip("BEFORE YOU GO", [["Payoff amount", "?"], ["Trade value", "?"], ["Gap", "$0", "g"]], "STOP!")),
 (d, "Ever been underwater on a car? Follow for more!", cta("EVER BEEN|UNDERWATER?", "miami", "float")),
], "Paying for two cars, driving one 🚗🚗 Ever been underwater on a loan? 👇 #carloan #tradein #carbuying #personalfinance #moneytok",
 "Paying for a car you don't have #shorts", "How negative equity gets rolled into a new car loan.", ["trade in", "negative equity", "car loan", "car buying", "personal finance"],
 ["Example math: owe $22,000, car worth $17,000 = $5,000 negative equity. Rolled into a $30,000 purchase = $35,000 borrowed (before tax, fees and any down payment)."])

# 037
ep("rent-to-own", "The $3,120 *TV*", "money", [
 (s, "$3,120. That's what I got for a $1,200 TV.", kit("home", [S(290, "evil", [[0, "hat"], [.5, "right"]])], [I("tv", 750, 940, 1.05, t="$1,200")], [big("$3,120"), sub("FOR A $1,200 TV", 640)])),
 (s, "No credit? No problem! Just $30 a week. Take it home today!", kit("shop", [S(320, "happy", "right", s=.74, look=[.7, 0])], [I("tv", 750, 960, 1, t="$30", sub="A WEEK!")], [bub("TAKE IT HOME!", 540, 440, size=84, c=GREEN, tail=-100)])),
 (s, "For 104 weeks. I say that part very quietly.", kit("roof", [S(540, "smirk", "shh", s=1.05, y=G+160)], [], [sub("(for 104 weeks)", 470, size=54)])),
 (s, "$30 times 104 is $3,120. The TV was $1,200. The rest is mine!", board([["$30 a week", "x 104"], ["Total paid", "$3,120", "r"], ["TV price", "$1,200"]], "$1,920", "EXTRA", note="Example rent-to-own deal")),
 (d, "What if I save the $30 a week instead?", kit("home", [D(320, "happy", [[0, "think"], [.4, "right"]])], [I("jar", 780, 940, 1.05, fill=.6, t="$30", sub="A WEEK")], [])),
 (s, "Then you'd own it in 40 weeks, and I'd have to get a real job!", kit("home", [S(330, "worried", "cheeks", s=.78, sweat=True, act="shake")], [I("calendar", 790, 920, 1.1, t="40", m="WEEKS")], [tx("$30 x 40 = $1,200", 470, size=90, c=MINT)])),
 (d, "Ask three things. The total price, how many weeks, and what happens if you miss one.", tip("ASK FIRST", [["Total price?", "1"], ["How many weeks?", "2"], ["If I miss one?", "3", "r"]], "BEFORE YOU SIGN!")),
 (d, "Rent it now, or wait 40 weeks? Follow for more!", cta("RENT NOW OR|WAIT 40 WEEKS?", "home", "peek")),
], "Only $30 a week... for 104 weeks 📺 Rent it now or wait 40 weeks? 👇 #renttoown #tv #budgeting #personalfinance #moneytok",
 "The $3,120 TV #shorts", "How weekly rent-to-own payments add up.", ["rent to own", "budgeting", "personal finance", "shopping", "money math"],
 ["Example math: $30 x 104 weeks = $3,120; minus a $1,200 cash price = $1,920 extra. $1,200 / $30 = 40 weeks. Real contracts vary, and many let you return the item."])

# 038
ep("how-visa-makes-money", "Visa never lent you a *penny*", "company", [
 (s, "$45.9 billion. And Visa didn't lend you a penny of it.", kit("office", [S(290, "evil", [[0, "hat"], [.5, "right"]])], [I("card", 770, 950, .95, wob=1, t="SWIPE")], [big("$45.9B"), sub("VISA REVENUE, FISCAL 2026", 640)])),
 (s, "You swipe, and you think I loaned you the money? That's your bank!", kit("shop", [S(280, "smirk", "shrug", s=.72)], [I("card", 680, 740, .8, t="YOUR CARD"), I("sign", 720, 960, 1, t="YOUR BANK", c=BLUE, at=.55)], [], [])),
 (s, "Me? I own the road. Every swipe drives on it.", kit("street", [S(230, "smirk", "right", s=.6, look=[.7, 0])], [I("tollbooth", 600, 1120, 1), I("car", -300, 1160, .5, to=[1400, 1160], t=[0, 1], lin=True, drive=True, t0=1)], [tx("SLICK'S SWIPE HIGHWAY", 440, size=76)])),
 (s, "281 billion transactions in one year. The banks pay me a small fee to use the road.", kit("roof", [S(280, "happy", "up", s=.7, act="laugh")], [*[I("card", 1300, 700 + (i % 3) * 170, .4, to=[-300, 700 + (i % 3) * 170], t=[i * .1, i * .1 + .55], lin=True, c=[GOLD, "#FF8FB1", "#8FD3FF"][i % 3], t2="") for i in range(6)]], [big("281 BILLION", 500), sub("TRANSACTIONS", 600)], note="Visa fiscal 2026 results")),
 (s, "Small fees, giant pile. And over half of it was profit!", bars("lobby", [["REVENUE", "$45.9B", 480, GOLD, dict(at=.08)], ["PROFIT", "$23.5B", 246, GREEN, dict(at=.45)]], [S(890, "evil", "rub", s=.6)], cx=380, note="Visa fiscal 2026: GAAP net income $23.5 billion")),
 (d, "So if I don't pay my card, that's not your problem?", kit("shop", [D(330, "neutral", "think", s=.78)], [I("card", 770, 850, .9, t="UNPAID", c="#FFD0D5", wob=1)], [])),
 (s, "Not my loan, not my problem! Beep beep!", kit("street", [S(420, "happy", "hold", s=.62, y=1080, to=[1500, 1080], t=[.35, 1], lin=True)], [I("car", 420, 1130, 1, to=[1500, 1130], t=[.35, 1], lin=True, drive=True, front=True, c=PUR)], [tx("BEEP BEEP!", 460, size=120, c=GOLD)])),
 (d, "Which company should we decode next? Follow for more!", cta("DECODE WHO|NEXT?", "miami", "hop")),
], "Visa made $45.9 BILLION without lending you a cent 💳 Which company next? 👇 #visa #creditcards #business #howcompaniesmakemoney #moneytok",
 "Visa never lent you a penny #shorts", "How Visa makes money without lending any.", ["visa", "credit cards", "business model", "payments", "how companies make money"],
 ["Visa fiscal 2026 results (Oct 27, 2026): net revenue $45.9 billion, GAAP net income $23.5 billion (51%). https://last10k.com/sec-filings/v/0001403161-26-000126.htm", "281 billion processed transactions in fiscal 2026: Visa Q4 2026 earnings summary, https://www.alpha-sense.com/earnings/v/", "Visa is a payments network; banks issue the cards and make the loans. Not affiliated with Visa."])

# 039
ep("stacked-discounts", "50% + 20% is *not* 70%", "money", [
 (s, "70% off? Nope. It's 60%. And you didn't even check.", kit("mall", [S(290, "evil", "rub")], [I("tag", 770, 960, 1.05, t="70%?", c="#FFD0D5", wob=1)], [big("70% OFF?"), sub("NICE TRY", 625)])),
 (s, "Half off! Plus an extra 20% off! I love this sign.", kit("mall", [S(270, "happy", "right", s=.72, look=[.7, 0])], [I("sign", 700, 700, 1.15, t="50% OFF"), I("sign", 730, 920, 1.05, t="+ EXTRA 20%", c=BLUE, at=.4, wob=1)], [])),
 (d, "50 plus 20... that's 70% off!", kit("mall", [D(540, "happy", "up", s=.85, act="hop")], [], [tx("50 + 20 = 70!!!", 460, size=110, c=GOLD)])),
 (s, "Watch closely. A $100 jacket. Half off makes it $50.", kit("mall", [S(240, "smirk", "right", s=.64)], [I("jacket", 640, 930, 1.1), I("tag", 880, 660, .8, t="$100", out=.6), I("tag", 880, 660, .95, t="$50", at=.6)], [])),
 (s, "Then it's 20% off the $50, not the $100. That's $10. You pay $40.", board([["Jacket", "$100"], ["50% off", "$50", "g"], ["20% off $50", "-$10", "g"]], "$40", "THAT'S 60% OFF", good=True)),
 (d, "And buy one, get one half off is just 25% off two!", kit("mall", [D(540, "happy", "reach", s=.78)], [I("shoe", 210, 1000, .85), I("shoe", 880, 1000, .85, c="#3D7BE0")], [tx("BOGO HALF OFF", 440, size=90, out=.55), big("25%", 570, at=.55)])),
 (s, "Close the store! Close the store! He can count!", kit("mall", [S(300, "shock", "up", s=.72, to=[1300], t=[.3, 1], lin=True, stride=True, sweat=True)], [I("sign", 540, 560, 1.2, t="CLOSED", at=.45, **{"in": "top"})], [])),
 (d, "Did you say 70 as well? Follow for more!", cta("DID YOU|SAY 70 TOO?", "mall", "fall")),
], "50% off + extra 20% off = ??? 🏷️ Did you say 70 too? 👇 #sale #shopping #mathtok #personalfinance #moneytok",
 "50% off plus 20% off is NOT 70% off #shorts", "The math behind stacked discounts.", ["discount math", "shopping", "sales", "personal finance", "math"],
 ["Math: $100 x 50% = $50; $50 x 80% = $40, which is 60% off. Buy one get one half off, same price: $200 -> $150 = 25% off."])

# 040
ep("free-shipping", "I spent *$12* to save $6", "money", [
 (s, "$12. You spent it to save $6, and you felt smart.", kit("office", [S(290, "evil", [[0, "rub"], [.5, "right"]])], [I("cart", 770, 1040, 1.05, t="+$12", wob=.5)], [big("$12"), sub("TO SAVE $6", 640)])),
 (s, "Your cart is $38. Shipping is $6. Ouch!", kit("home", [D(300, "worried", "think", s=.74)], [I("phone", 770, 840, 1, title="YOUR CART", rows=[["Items", "$38"], ["Shipping", "$6", "r"], ["Total", "$44"]])], [])),
 (s, "But wait! Free shipping starts at $50! You're only $12 away!", kit("show", [S(540, "happy", "up", s=.7, act="laugh")], [], [big("ONLY $12", 480), pill("AWAY FROM FREE SHIPPING!", 600, bg=GREEN, at=.45)], [fx("spark")])),
 (s, "So you add a $12 candle. Shaped like a foot.", kit("home", [D(300, "happy", "right", s=.74, look=[.7, 0])], [I("footcandle", 760, 950, 1.3, at=.3)], [tx("ADD TO CART!", 470, size=100, c=GOLD, at=.2)])),
 (s, "You pay $50 instead of $44. I got $6 more, and you said thank you!", board([["Without candle", "$44"], ["With candle", "$50", "r"]], "+$6", "FOR ME", m="evil")),
 (d, "Hold on. I paid $6 for a foot?", kit("home", [D(420, "shock", "hold", s=.9, y=G+60)], [I("footcandle", 800, 930, 1, wob=1)], [])),
 (s, "But it's eucalyptus!", kit("office", [S(540, "happy", "hold", s=1.0, y=G+130)], [I("footcandle", 540, 1080, .8, front=True)], [tx("IT'S EUCALYPTUS!", 440, size=96, c=MINT)])),
 (d, "Only add it if you'd buy it anyway. What did you add just to get free shipping? Follow for more!", cta("WHAT DID YOU|ADD TO THE CART?", "sunset", "sneak")),
], "He bought a foot candle to get free shipping 🦶🕯️ What did YOU add just to hit the minimum? 👇 #onlineshopping #freeshipping #shopping #personalfinance #moneytok",
 "I spent $12 to save $6 #shorts", "The free shipping minimum trick.", ["free shipping", "online shopping", "spending", "personal finance", "marketing tricks"],
 ["Example math: $38 + $6 shipping = $44; $38 + $12 = $50 with free shipping; $50 - $44 = $6 more spent"])

# 041
ep("capital-gains", "One day costs you *$350*", "money", [
 (s, "$350. That's the tax bonus I get when you sell one day too early.", kit("tax", [S(290, "evil", [[0, "rub"], [.5, "right"]])], [I("calendar", 780, 960, 1.1, t="365", m="DAY")], [big("$350"), sub("FOR SELLING TOO EARLY", 640)])),
 (s, "Your stock is up $5,000! Sell it right now! And don't look at the date!", kit("office", [S(780, "happy", "up", s=.76, act="laugh"), D(260, "happy", "hold", s=.68)], [], [big("+$5,000", 500, fill="url(#greeng)", side="#0A4A2C"), pill("SELL! SELL! SELL!", 630, at=.4)])),
 (s, "Held it one year or less? That's short-term. It's taxed like your paycheck.", kit("tax", [S(300, "smirk", "right", s=.74, look=[.7, 0])], [I("paper", 780, 890, 1.1, title="SHORT-TERM", rows=[["Held", "1 yr or less"], ["Taxed like", "wages", "r"]])], [])),
 (s, "In the 22% bracket, I get $1,100. But hold it more than a year, and most people pay 15% or less.", bars("tax", [["22%", "$1,100", 480, RED, dict(at=.08)], ["15%", "$750", 327, GREEN, dict(at=.6)]], [S(890, "worried", "shh", s=.58)], cx=380, note="Federal tax on a $5,000 gain. IRS Topic 409")),
 (d, "So the calendar is worth $350?", kit("office", [D(330, "happy", "right", s=.78, look=[.7, 0])], [I("calendar", 780, 860, 1.25, t="366", m="DAY", wob=.6)], [tx("$1,100 - $750 = $350", 460, size=80, c=MINT)])),
 (s, "Who gave him a calendar?", kit("tax", [S(540, "angry", [[0, "shrug"], [.5, "up"]], s=1.05, y=G+170, act="shake")], [], [], z1=1.12)),
 (d, "Taxes aren't the only reason to sell or hold. Just know your date before you click.", tip("KNOW THE DATE", [["1 year or less", "short", "r"], ["Over 1 year", "long", "g"], ["Rates", "0/15/20"]], "CHECK IT!")),
 (d, "Did you know about the one-year line? Follow for more!", cta("DID YOU KNOW THE|1-YEAR LINE?", "sunset", "peek")),
], "One day on the calendar = $350 in taxes 📅 Did you know about the one-year line? 👇 #capitalgains #taxes #investing #personalfinance #financetok",
 "One day can cost you $350 in tax #shorts", "Short-term vs long-term capital gains.", ["capital gains", "taxes", "investing basics", "stocks", "personal finance"],
 ["IRS Topic no. 409: assets held more than one year are long-term, one year or less short-term; the rate on most net capital gain is no higher than 15% for most individuals (0% and 20% also exist). Short-term gains are taxed as ordinary income. https://www.irs.gov/taxtopics/tc409", "Example math: $5,000 x 22% = $1,100; $5,000 x 15% = $750; difference $350. Federal only, assuming the whole gain is taxed at those rates. Not advice to buy, sell or hold anything."])

# ---------- staging: extra action per scene, then an auto-director so nothing just stands there ----------
def V(ep_no, sc): return EP[ep_no - 12]["scenes"][sc - 1][2]
def add(ep_no, sc, items=(), chars=(), t=(), f=(), **k):
    v = V(ep_no, sc)
    for key, new in (("items", items), ("chars", chars), ("tx", t), ("fx", f)): v.setdefault(key, []).extend(new)
    v.update(k)
def at_item(ep_no, sc, n, **k): V(ep_no, sc)["items"][n].update(k)
def at_char(ep_no, sc, n, **k): V(ep_no, sc)["chars"][n].update(k)
H = "hammer"
add(12, 2, [I("coin", 735, 520, .3, to=[735, 850], t=[.3, .42], at=.28, out=.43, t2=""), I("coin", 735, 520, .3, to=[735, 850], t=[.58, .7], at=.56, out=.71)], punch=[.43, .71]); at_item(12, 2, 0, hit=[.43, .71])
at_item(12, 4, 0, **{"in": "right"})
at_item(12, 6, 0, **{"in": "left"}); at_item(12, 6, 1, **{"in": "right"})
at_item(13, 2, 0, **{"in": "top"}, dy=0)
add(13, 5, [], [], punch=[.4])
at_item(14, 4, 0, hit=[.3, .5, .7]); at_char(14, 4, 0, p=[[0, "hold"], [.3, "up"], [.4, "hold"], [.55, "up"]])
at_item(14, 5, 0, hit=[.75])
add(15, 2, [I(H, 980, 420, .8, r=60, to=[860, 640], t=[.42, .5], spin=-95, at=.3, out=.62, front=True)], f=[fx("impact", x=760, y=780, at=.5, s=1.1)], punch=[.5]); at_item(15, 2, 0, out=.5); at_item(15, 2, 1, at=.5, **{"in": "slam"})
add(15, 4, [I("scissors", 250, 640, .7, wob=1)])
at_item(16, 2, 0, **{"in": "top"}, dy=60); at_char(16, 2, 0, p=[[0, "hold"], [.4, "shrug"]])
at_item(16, 3, 0, **{"in": "top"}); at_item(16, 3, 1, **{"in": "slam"}); add(16, 3, punch=[.52])
add(16, 4, f=[fx("coins", x=560, y=800, at=.35)], punch=[.35])
add(17, 2, punch=[.38]); add(17, 4, punch=[.38]); add(17, 3, f=[fx("dust", x=700, at=.42), fx("impact", x=700, y=900, at=.42, s=1.2)])
at_item(17, 6, 0, hit=[.3, .6]); add(17, 6, f=[fx("coins", x=820, y=900, at=.3)])
add(18, 2, [I("card", 420, 890, .5, to=[690, 850], t=[.6, .75], arc=190, spin=360, at=.58)], punch=[.75]); V(18, 2)["chars"][1].pop("hold"); at_char(18, 2, 1, p=[[0, "up"], [.55, "give"]]); at_char(18, 2, 0, p=[[0, "give"], [.72, "up"]])
V(18, 3)["items"][0].update(roll=True, out=.36); add(18, 3, [I("calendar", 760, 860, 1.25, t="8", m="DAY", at=.36, **{"in": "slam"})], punch=[.4])
add(18, 5, [I("bag", 560, 1150, .01)])
at_char(19, 2, 0, p=[[0, "up"], [.3, "give"]]); at_char(19, 2, 1, p=[[0, "up"], [.5, "give"], [.7, "up"]]); add(19, 2, f=[fx("coins", x=560, y=900, at=.55)], punch=[.55])
add(20, 2, [I("scissors", 560, 660, .75, r=70, to=[860, 620], t=[.2, .75], at=.18, out=.85, front=True)]); at_item(20, 2, 0, **{"in": "top"})
at_item(20, 4, 0, to=[560, 860], tw=[.45, .62]); at_char(20, 4, 0, p=[[0, "cheeks"], [.45, "up"]]); add(20, 4, f=[fx("dust", x=560, y=1000, at=.6)], punch=[.6])
at_item(20, 6, 1, **{"in": "slam"}); at_item(20, 6, 0, **{"in": "top"}); add(20, 6, punch=[.52])
at_item(21, 2, 0, **{"in": "top"}); add(21, 2, f=[fx("coins", x=720, y=900, at=.75)], punch=[.72])
for k in range(6): at_item(21, 4, k, throw=[420, 800])
add(22, 2, punch=[.5]); at_item(22, 2, 0, hit=[.3, .6])
V(22, 3)["items"] = [I("safe", 780, 1050, 1.0, open=.02, t="YOURS", out=.5), I("safe", 780, 1050, 1.0, at=.5), I("sack", 520, 700, .55, t="$", to=[780, 1050, .3], tw=[.1, .4], arc=200, out=.45)]; at_char(22, 3, 0, p=[[0, "give"], [.45, "rub"]]); add(22, 3, f=[fx("impact", x=780, y=1050, at=.5, s=1.1)], punch=[.5])
add(23, 2, [I("paper", 330, 880, .4, title="TITLE", to=[760, 860], t=[.6, .78], arc=160, spin=360, at=.55)], punch=[.78]); V(23, 2)["chars"][1].pop("hold"); at_char(23, 2, 0, p=[[0, "give"], [.75, "up"]], m=[[0, "smirk"], [.75, "evil"]])
add(23, 7, f=[fx("dust", x=420, y=1200, at=.5)], punch=[.5])
at_item(24, 2, 0, **{"in": "top"}, hit=[.5]); at_char(24, 2, 0, p=[[0, "right"], [.5, "shrug"]])
at_item(24, 4, 0, **{"in": "top"}, hit=[.4, .65]); add(24, 4, punch=[.4, .65])
at_item(24, 6, 0, **{"in": "top"}, dy=120); at_item(24, 7, 0, throw=[1000, 500], at=.3)
at_item(25, 2, 0, hit=[.5]); add(25, 2, [I("bill", 860, 700, .9, n=5, at=.35, throw=[780, 900])], f=[fx("rain", n=10, at=.4)], punch=[.4])
add(25, 3, f=[fx("impact", x=760, y=900, at=.6, s=1.5, c="#FFF1A8")]); add(25, 4, f=[fx("impact", x=320, y=940, at=.65, s=1.5, c="#FFF1A8")])
at_item(25, 5, 1, hit=[.8]); add(25, 5, f=[fx("coins", x=860, y=860, at=.8)], punch=[.8])
add(26, 2, f=[fx("suck", a=[780, 860], b=[430, 900], at=.3)]); at_item(26, 2, 0, **{"in": "top"}); at_char(26, 2, 0, p=[[0, "right"], [.3, "give"], [.7, "shrug"]])
at_item(26, 3, 0, hit=[.6]); add(26, 3, [I("bill", 760, 420, .8, to=[760, 800], t=[.1 + .16 * k, .24 + .16 * k], at=.1 + .16 * k, out=.25 + .16 * k) for k in range(5)])
add(27, 2, [I("sign", 770, 1130, .62, t="MY HOUSE", at=.45, front=True, **{"in": "slam"})], punch=[.5]); at_item(27, 6, 0, hit=[.4, .6]); add(27, 6, [I("bill", 760, 480, .9, to=[780, 820], t=[.45, .6], at=.42, out=.61)])
at_item(27, 7, 0, **{"in": "slam"}, at=.45)
V(28, 2)["items"] = [I("tag", 740, 860, 1.1, t="$1,460", out=.5), I(H, 1000, 430, .95, r=70, to=[840, 640], t=[.4, .5], spin=-100, at=.12, out=.62, front=True), *[I("coin", 560 + (k % 4) * 120, 760 + k // 4 * 130, .42, t="$4", at=.5 + k * .015, throw=[740, 860]) for k in range(12)]]; add(28, 2, f=[fx("impact", x=740, y=840, at=.5, s=1.5)], punch=[.5]); V(28, 2)["tx"] = [tx("SMASH!", 460, size=130, c=GOLD, at=.5)]; at_char(28, 2, 0, p=[[0, "rub"], [.35, "upR"], [.48, "give"], [.65, "up"]])
at_item(28, 3, 1, **{"in": "slam"}); add(28, 3, punch=[.52]); at_item(28, 6, 0, **{"in": "top"}, dy=70); at_item(28, 6, 1, throw=[330, 900])
at_item(29, 2, 1, **{"in": "slam"}); add(29, 2, punch=[.58]); at_char(29, 2, 0, p=[[0, "hold"], [.5, "up"], [.6, "hold"]])
at_item(29, 4, 0, throw=[230, 900], at=.05); at_item(29, 4, 1, throw=[230, 900])
add(30, 2, punch=[.48]); at_item(30, 2, 1, **{"in": "top"})
V(30, 4)["items"] = [I("boulder", 620, 1090, .55, t="$2,000", to=[1500, 300], tw=[.45, .75], spin=700, out=.76), ]; V(30, 4)["items"][0].update(tw=[.45, .75], t="$2,000"); V(30, 4)["fx"] = [fx("impact", x=600, y=1080, at=.45, s=1), fx("coins", x=900, y=900, at=.5)]; at_char(30, 4, 0, p=[[0, "hips"], [.36, "upL"], [.45, "right"], [.6, "up"]], act=None); add(30, 4, punch=[.45])
at_item(30, 6, 0, **{"in": "top"}, dy=70); at_item(30, 6, 1, **{"in": "top"}, dy=70, at=.45); add(30, 6, punch=[.5])
at_item(31, 5, 0, **{"in": "right"}); at_item(31, 6, 0, hit=[.3, .55]); at_item(31, 6, 1, throw=[330, 900])
at_item(32, 1, 0, hit=[.5]); add(32, 2, [I("bill", 520, 700, .8, at=.35, throw=[800, 900])], f=[fx("spark")], punch=[.35]); at_item(32, 3, 0, **{"in": "top"})
at_item(32, 6, 0, throw=[330, 900], at=.35); add(32, 6, f=[fx("coins", x=760, y=840, at=.5)], punch=[.45]); at_char(32, 7, 1, **{"in": "drop"}, at=.3)
at_char(33, 2, 1, p=[[0, "hips"], [.6, "shrug"]]); add(33, 2, [I("clock", 800, 520, .55, wob=1)])
at_char(33, 6, 0, m=[[0, "angry"]], p=[[0, "hips"], [.5, "upL"], [.62, "left"]]); add(33, 6, [I("bag", 560, 820, .55, t="", c="#8E61BC", to=[250, 850], tw=[.6, .68], spin=-300, at=.58)], f=[fx("impact", x=230, y=880, at=.68, s=1.1)], punch=[.68]); at_char(33, 6, 1, to=[120, G], t=[.68, .78], m=[[0, "smirk"], [.66, "shock"]], p=[[0, "hips"], [.66, "up"]])
at_item(34, 4, 0, **{"in": "slam"}, at=.12); at_item(34, 4, 1, **{"in": "slam"}, at=.42); at_item(34, 4, 2, **{"in": "slam"}, at=.68); add(34, 4, punch=[.15, .45, .71]); at_char(34, 4, 0, p=[[0, "call"], [.12, "right"], [.4, "upR"], [.45, "right"], [.66, "upR"], [.71, "right"]])
add(34, 7, [I("phone", 830, 860, .6, title="CALL ENDED", bad=True, rows=[], at=.05, **{"in": "slam"})], punch=[.1]); at_char(34, 7, 0, x=400)
add(35, 2, f=[fx("impact", x=560, y=760, at=.5, s=1.5, c="#FFB3BB")]); at_char(35, 2, 1, p=[[0, "rub"], [.42, "upL"], [.5, "left"]])
at_item(36, 5, 0, to=[540, 1230], t=[.1, .95]); V(36, 5)["items"][0].update(t="$35,000", tw=[.1, .95]); at_char(36, 5, 0, to=[430, 1185], t=[.1, .95])
at_item(36, 4, 0, **{"in": "top"}); at_char(36, 4, 0, p=[[0, "right"], [.45, "shh"]]); at_item(36, 6, 0, **{"in": "left"}); at_item(36, 6, 1, **{"in": "right"}, at=.35)
at_item(37, 2, 0, **{"in": "top"}, dy=140); at_item(37, 5, 0, hit=[.4, .6]); add(37, 5, [I("bill", 770, 480, .9, to=[780, 820], t=[.3, .45], at=.28, out=.46), I("bill", 770, 480, .9, to=[780, 820], t=[.5, .65], at=.48, out=.66)])
at_item(37, 6, 0, **{"in": "slam"}, at=.2); add(37, 6, punch=[.25])
at_item(38, 2, 0, throw=[280, 900], at=.12); at_item(38, 2, 1, **{"in": "slam"}); add(38, 2, punch=[.58])
at_item(38, 6, 0, **{"in": "top"}, dy=70)
at_item(39, 2, 0, **{"in": "top"}, dy=70); at_item(39, 2, 1, **{"in": "slam"}); add(39, 2, punch=[.44])
add(39, 4, [I("scissors", 1000, 560, .6, r=-60, at=.38, out=.72, front=True)], f=[fx("impact", x=880, y=660, at=.6, s=.9)], punch=[.6]); at_item(39, 4, 2, **{"in": "slam"})
at_item(39, 6, 0, throw=[540, 900], at=.08); at_item(39, 6, 1, throw=[540, 900], at=.3)
at_item(40, 2, 0, **{"in": "right"}); at_item(40, 4, 0, **{"in": "top"}, dy=110, at=.45); add(40, 4, punch=[.5]); add(40, 3, f=[fx("coins", x=540, y=900, at=.45)], punch=[.45])
at_item(40, 6, 0, hit=[.5]); at_item(41, 3, 0, **{"in": "top"})
V(41, 5)["items"][0].update(t="365", out=.42); add(41, 5, [I("calendar", 780, 860, 1.35, t="366", m="DAY", wob=.6, at=.42, **{"in": "slam"})], f=[fx("coins", x=780, y=700, at=.46)], punch=[.46]); add(41, 2, f=[fx("rain", n=9, at=.35)], punch=[.4])

STYLE = {  # math board, Dex's fix, chart, Slick's ending. Neighbouring days never share a look.
 12: ("chalk", "phone", "cash", dict(gag="jar")), 13: ("receipt", "list", "tube", dict(gag="mop")), 14: ("calc", "crates", "cash", dict(gag="chase")), 15: ("receipt", "signs", "tube", dict(gag="balloon", pt="")),
 16: ("calc", "crates", "tower", dict(gag="tow", bg="lot")), 17: ("score", "cards", "tube", dict(gag="fall")), 18: ("billboard", "list", "cash", dict(gag="cage")), 19: ("score", "phone", "tower", dict(gag="treadmill", pt="JAN 1")),
 20: ("receipt", "cards", "cash", dict(gag="squash", prop="blender", ps=1.2)), 21: ("score", "signs", "cash", dict(gag="squash", prop="ticket", pt="NO", ps=.9)), 22: ("calc", "list", "tube", dict(gag="barrel")), 23: ("chalk", "phone", "tower", dict(gag="tow", bg="street")),
 24: ("receipt", "cards", "tower", dict(gag="mop", bg="shop")), 25: ("score", "signs", "cash", dict(gag="hook")), 26: ("chalk", "list", "tube", dict(gag="sink", bg="miami")), 27: ("billboard", "crates", "tower", dict(gag="fall")),
 28: ("calc", "cards", "cash", dict(gag="squash", prop="gadget", ps=1.2)), 29: ("chalk", "list", "tube", dict(gag="treadmill", pt="50 HRS", bg="gym")), 30: ("score", "signs", "tube", dict(gag="roll", bg="roof")), 31: ("calc", "cards", "tower", dict(gag="balloon", pt="")),
 32: ("receipt", "phone", "cash", dict(gag="hook")), 33: ("chalk", "crates", "tower", dict(gag="chase", by="gran", bg="home")), 34: ("score", "list", "cash", dict(gag="cage", bg="callroom")), 35: ("billboard", "signs", "tower", dict(gag="barrel")),
 36: ("calc", "phone", "cash", dict(gag="sink")), 37: ("chalk", "cards", "tube", dict(gag="mop", bg="shop")), 38: ("score", "phone", "cash", dict(gag="chase", prop="card", pt="SWIPE", bg="miami")), 39: ("billboard", "signs", "tower", dict(gag="squash", prop="tag", pt="60%", ps=1.1)),
 40: ("receipt", "crates", "cash", dict(gag="squash", prop="footcandle", ps=1.2)), 41: ("score", "list", "tube", dict(gag="squash", prop="calendar", pt="366", pm="DAY", ps=1.1))}
BGS = dict(signs="street", cards="show", crates="mall", list="office", phone="burst")
RIDE = {14: None, 16: 1, 19: 0, 24: 0, 26: 1, 27: 0, 30: None, 31: 0, 32: 0, 33: None, 35: 2, 38: 0, 41: None}
MOODS = {12: "heist", 13: "march", 14: "spy", 15: "heist", 16: "surf", 17: "disco", 18: "spy", 19: "chip", 20: "disco", 21: "swing", 22: "miami", 23: "surf", 24: "swing", 25: "heist", 26: "miami", 27: "march", 28: "disco", 29: "chip", 30: "surf",
 31: "miami", 32: "swing", 33: "march", 34: "spy", 35: "chip", 36: "surf", 37: "disco", 38: "swing", 39: "miami", 40: "heist", 41: "march"}
def first(x): return x if isinstance(x, str) else x[0][1]
def direct():
    for n, e in enumerate(EP, 12):
        bd, tp, br, end = STYLE[n]
        for j, (who, text, v) in enumerate(e["scenes"]):
            t = v["type"]
            if t == "board": v["style"] = bd
            elif t == "tip": v["style"] = tp; v.pop("bg", None); v["bg"] = BGS[tp]
            elif t == "bars":
                v["style"] = br
                if RIDE.get(n) is not None: v["ride"] = RIDE[n]
            elif t == "kcta": v.update({k: x for k, x in end.items()})
            elif t == "kit":
                ch = v["chars"]
                if any(i["p"] == "treadmill" for i in v["items"]) and v["bg"] == "gym": v["noamb"] = 1
                # one big talking head = a real close-up
                if len(ch) == 1 and ch[0].get("s", .74) >= .9 and not any(i["p"] in ("footcandle",) for i in v["items"]):
                    c = ch[0]; c["cu"] = 1; c.pop("y", None); v["cu"] = v.get("tint") and 1 or 1; v.setdefault("z1", 1.1); v["cy"] = 900
                    for x in v["tx"]: x["y"] = x.get("y", 460) + 50
                    if isinstance(c["m"], str) and c["m"] in ("angry", "shock"): v["speed"] = 1
                    for i in v["items"]: i.setdefault("front", True)
                    if isinstance(c["p"], str): c["p"] = [[0, "hips" if c["p"] != "hips" else "shrug"], [.22, c["p"]]]
                # keep everyone's feet on the floor
                for c in ch:
                    if not c.get("cu") and "to" not in c and c.get("act") not in ("run",) and G < c.get("y", G) <= G + 130: c["y"] = G + 8
                if j == 0:
                    v.setdefault("punch", [.5]); v["fx"].append(fx("coins", x=780, y=820, at=.5, n=14))
                    for i in v["items"]: i.setdefault("hit", [.5])
                    for c in ch:
                        if isinstance(c["p"], str): c["p"] = [[0, c["p"]], [.5, "up" if c["p"] != "up" else "hips"]]
                else:
                    if not v.get("punch"):
                        b = [i["at"] + .04 for i in v["items"] if i.get("at")] + [q[0] for c in ch if not isinstance(c["p"], str) for q in c["p"][1:]] + [x["at"] for x in v["tx"] if x.get("at")]
                        v["punch"] = sorted({round(min(.9, x), 2) for x in b})[:3] or [.5]
                    for c in ch:
                        if isinstance(c["p"], str) and not c.get("act") and not c.get("hold") and "to" not in c:
                            alt = dict(right="give", hips="shrug", give="right", up="hips", hold="up", think="hips", cheeks="up", shrug="hips", reach="up", rub="up", left="upL", shh="hips", call="hips").get(c["p"], "shrug")
                            c["p"] = [[0, alt], [.18, c["p"]], [.6, alt], [.74, c["p"]]]
                    if not any(c.get("in") for c in ch) and ch and j % 3 == 1 and "to" not in ch[0]: ch[0]["in"] = "drop"; v["fx"].append(fx("dust", x=ch[0]["x"], at=.07))
direct()

# ---------- write ----------
def sfx(v):
    out = []
    def add(n, at, vol): out.append([n, round(min(.95, at), 3), vol])
    t = v["type"]
    if t == "board": add("ching", v.get("fin", .62), .5); add("thud", v.get("fin", .62) + .02, .45); [add("pop", .05 + i * .17, .3) for i in range(len(v["lines"]))]
    n = len(v.get("rows", []))
    if t == "tip": add("scratch", 0, .55); [add(dict(phone="pop", signs="thud", cards="splat", crates="thud", list="pop")[v["style"]], .18 + i * .5 / n, .5) for i in range(n)]; add(dict(phone="thud", signs="slide").get(v["style"], "jingle"), .78, .5)
    if t == "kcta": add("pop", .55, .45); add(dict(fall="slide", hook="slide", balloon="slide", squash="thud", cage="thud", roll="thud", jar="thud", tow="beep", chase="slide").get(v["gag"], "pop"), .33, .7); v["gag"] in ("squash", "roll") and add("splat", .36, .6)
    if t == "bars": [add("coins", b["at"], .4) for b in v["bars"]]; [add("thud", b["at"] + .2, .4) for b in v["bars"]]
    if t == "grid": add("jingle", .2, .3)
    for i in v.get("items", []):
        if i.get("in") in ("top", "slam"): add("thud", i.get("at", 0) + .06, .6)
        elif i.get("throw"): add("whoosh", i.get("at", 0), .3); add("pop", i.get("at", 0) + .1, .4)
        elif i.get("at"): add("pop", i["at"], .35)
        for h in i.get("hit", []): add("thud", h, .3)
        if i["p"] in ("check", "balloon") and i.get("bites"): add("splat", .3, .25)
        if i["p"] in ("tow",): add("beep", .02, .4)
    for x in v.get("tx", []):
        if x.get("at"): add("ching" if x["k"] == "big" else "pop", x["at"], .35)
    for x in v.get("fx", []):
        if x["k"] == "coins": add("coins", x.get("at", 0), .5)
        if x["k"] == "impact": add("splat", x.get("at", 0), .5)
    for c in v.get("chars", []):
        if c.get("in") == "drop": add("slide", 0, .25); add("thud", .07, .6)
    seen, res = set(), []
    for o in sorted(out, key=lambda o: o[1]):
        key = round(o[1] * 12)
        if key not in seen: seen.add(key); res.append(o)
    return res[:9]

if __name__ == "__main__":
    start, plan = date(2026, 12, 25), []
    for i, e in enumerate(EP):
        eid = f"{12 + i:03d}-{e['slug']}"
        scenes = []
        for j, (who, text, v) in enumerate(e["scenes"]):
            sc = dict(id=f"s{j + 1}", who="dex" if who == "gran" else who, text=text)
            say = speak(text)
            if say != text: sc["say"] = say
            if who == "gran": sc["voice"] = "bf_emma"
            v = dict(v); v["sfx"] = sfx(v); sc["visual"] = v
            scenes.append(sc)
        desc = e["desc"] + "\n\nSources and math:\n" + "\n".join("- " + x for x in e["sources"]) + "\n\nEducational content, not financial advice. Voice is AI-generated."
        o = dict(id=eid, kind=e["kind"], theme="toonpro", music=MOODS[12 + i], date=str(start + timedelta(days=i)), title=e["title"], scenes=scenes, caption=e["caption"], sources=e["sources"], youtube=dict(title=e["yt"], description=desc, tags=e["tags"]))
        p = ROOT / "episodes" / eid; p.mkdir(parents=True, exist_ok=True)
        (p / "episode.json").write_text(json.dumps(o, indent=1, ensure_ascii=False) + "\n")
        w = sum(len(x["text"].split()) for x in scenes)
        plan.append((eid, o["date"], w, len(scenes)))
    for p in plan: print(*p)
