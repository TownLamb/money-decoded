"""Contact sheet of preview_toon stills. Usage: python3 tools/sheet.py <id> ... -> out/sheet-NNN.jpg"""
import json, pathlib, sys, cv2, numpy as np
R = pathlib.Path(__file__).resolve().parent.parent
for i in sys.argv[1:]:
    e = json.loads((R / "episodes" / i / "episode.json").read_text())
    rows = [np.hstack([cv2.imread(str(R / f"out/{i}/p-{s['id']}-{k}.jpg"))[:385] for s in e["scenes"]]) for k in "ab"]
    cv2.imwrite(str(R / f"out/sheet-{i[:3]}.jpg"), np.vstack(rows))
