"""Small map for the slides from Natural Earth (public domain), Pakistan point-of-view boundaries.

Usage: python scripts/make_map.py countries_pak.geojson rivers.geojson
"""
import json
import sys
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parents[1] / "deck" / "src" / "map.json"
BOX = (58, 21, 80, 39)


def simplify(p, tol):
    """Douglas-Peucker line simplification."""
    p = np.asarray(p, float)[:, :2]
    keep = np.zeros(len(p), bool)
    keep[[0, -1]] = True
    stack = [(0, len(p) - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        d = p[b] - p[a]
        q = p[a + 1:b] - p[a]
        n = np.hypot(*d)
        dist = np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / n if n else np.hypot(*q.T)
        k = int(dist.argmax())
        if dist[k] > tol:
            k += a + 1
            keep[k] = True
            stack += [(a, k), (k, b)]
    return p[keep].round(3).tolist()


def rings(g):
    return [r[0] for r in (g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]])]


countries = json.load(open(sys.argv[1], encoding="utf-8"))["features"]
pak = [f for f in countries if f["properties"].get("ADM0_A3") == "PAK"]
shape = [simplify(r[:len(r) // 2 + 1], .03) + simplify(r[len(r) // 2:], .03)[1:] for r in rings(pak[0]["geometry"]) if len(r) > 150]
rivers = []
for f in json.load(open(sys.argv[2], encoding="utf-8"))["features"]:
    g = f["geometry"]
    if g and f["properties"].get("name") in ("Indus", "Sutlej", "Chenab", "Jhelum", "Ravi", "Panjnad"):
        for line in (g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]):
            if all(BOX[0] < x < BOX[2] and BOX[1] < y < BOX[3] for x, y, *_ in line):
                rivers.append(simplify(line, .04))
OUT.write_text(json.dumps({"pakistan": shape, "rivers": rivers}))
print(len(shape), "shapes", sum(map(len, shape)), "points,", len(rivers), "rivers", OUT.stat().st_size, "bytes")
