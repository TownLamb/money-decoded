#!/usr/bin/env python3
"""Put finished episodes 012-041 on the calendar (docs/content.json). Only adds an episode whose video exists.
YouTube stays on standby until the owner says to post."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
p = R / "docs/content.json"; c = json.loads(p.read_text())
new = []
for f in sorted((R / "episodes").glob("*/episode.json")):
    e = json.loads(f.read_text()); i = e["id"]; v = f"videos/{i}.mp4"
    if not "012" <= i < "042" or not (R / v).exists() or (R / f"out/{i}/raw.mp4").exists(): continue
    new.append(dict(id=i, date=e["date"], title=e["title"].replace("*", ""), kind=e["kind"], status="ready",
        tiktok=dict(time="7:00 PM", video=v, caption=e["caption"], status="ready"),
        youtube=dict(time="On standby", status="standby", video=v), sources=e["sources"]))
ids, days = {n["id"] for n in new}, {n["date"] for n in new}
c["items"] = [x for x in c["items"] if x["id"] not in ids and not (x["status"] == "planned" and x["date"] in days)] + new
c["items"].sort(key=lambda x: x["date"])
p.write_text(json.dumps(c, indent=2, ensure_ascii=False) + "\n"); print(len(new), "on calendar;", len(c["items"]), "items total")
