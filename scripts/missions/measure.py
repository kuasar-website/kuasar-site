"""Measure a mission's CAD mesh and print the numbers the drawings are built from.

    python3 -I scripts/missions/measure.py <mesh-dir> <id> > scripts/missions/data/<id>.measured.json

<mesh-dir> holds <id>.npz files: triangle meshes made from the team's STEP assemblies by
tess.py in the team's CAD archive (FreeCAD, one body id per solid). The CAD is not in git.
Stations are millimetres from the tail along the rocket's axis; radii are from the axis.
The STEP files carry no part names (every product is named "0"), so bodies are listed by
id and position only. Names are added by hand in <id>.drawing.json.
"""
import json
import sys

import numpy as np

# axis index, axis centre in the other two coordinates, body ids of the nose cone and one fin
ROCKETS = {
    "tank": dict(axis=2, centre=(0.0, 0.0), nose=807, fin=0, fins=(0, 1, 3, 7)),
    "orijin-3c273": dict(axis=2, centre=(0.0, 0.0), nose=1522, fin=4, fins=(0, 4, 13, 27)),
    "orijin-3c48": dict(axis=1, centre=(465.2, 992.2), nose=4, fin=45, fins=(43, 44, 45, 48)),
    "kocbasi": dict(axis=2, centre=(0.0, 0.0)),
}
MIN_SIZE = 2500  # length x half-width, mm2: smaller bodies (bolts, components) are left out


def hull(points):
    pts = sorted(set(map(tuple, np.round(points, 1).tolist())))

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    lower, upper = [], []
    for p in pts:
        while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0.5:
            lower.pop()
        lower.append(p)
    for p in reversed(pts):
        while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0.5:
            upper.pop()
        upper.append(p)
    return lower[:-1] + upper[:-1]


def main(mesh_dir, mission):
    cfg = ROCKETS[mission]
    data = np.load(f"{mesh_dir}/{mission}.npz")
    tris, ids = data["tris"], data["ids"]
    ax = cfg["axis"]
    other = [i for i in range(3) if i != ax]
    points = tris.reshape(-1, 3)
    tail = float(points[:, ax].min())
    length = float(points[:, ax].max()) - tail

    def body(i):
        v = tris[ids == i].reshape(-1, 3)
        station = v[:, ax] - tail
        radius = np.hypot(v[:, other[0]] - cfg["centre"][0], v[:, other[1]] - cfg["centre"][1])
        return v, station, radius

    bodies = []
    for i in np.unique(ids):
        v, s, r = body(i)
        half = (v[:, other].max(0) - v[:, other].min(0)) / 2
        centre = (v[:, other].max(0) + v[:, other].min(0)) / 2 - np.array(cfg["centre"])
        # rings, bulkheads and plates are thin but sit on the axis: keep them
        disc = r.max() > 40 and np.abs(centre).max() < 1
        if (s.max() - s.min()) * half.max() < MIN_SIZE and not disc and mission != "kocbasi":
            continue
        bodies.append(
            dict(
                id=int(i),
                **{"from": round(float(s.min()), 1), "to": round(float(s.max()), 1)},
                rMax=round(float(r.max()), 1),
                rMin=round(float(r.min()), 1),
                offAxis=[round(float(c), 1) for c in centre],
            )
        )
    bodies.sort(key=lambda b: (b["from"], b["to"]))
    out = dict(mission=mission, unit="mm", length=round(length, 1), bodies=bodies)

    if "nose" in cfg:
        shell = max((b for b in bodies if b["id"] not in cfg["fins"]), key=lambda b: b["rMax"])
        out["bodyRadius"] = shell["rMax"]
        _, s, r = body(cfg["nose"])
        # the exposed nose starts where the body tubes end
        tubes = [b for b in bodies if b["rMax"] == shell["rMax"] and b["id"] != cfg["nose"]]
        base = max(b["to"] for b in tubes)
        nose_len = length - base
        profile = []
        for k in range(0, 21):
            x = base + nose_len * k / 20
            near = np.abs(s - x) < nose_len / 40
            profile.append([round(x, 1), float(r[near].max()) if near.any() else 0.0])
        # A band can miss the outer skin and catch an inner wall. The skin only narrows
        # toward the tip, so a sample is never smaller than the ones after it.
        for k in range(len(profile) - 2, -1, -1):
            profile[k][1] = max(profile[k][1], profile[k + 1][1])
        profile = [[x, round(r_, 1)] for x, r_ in profile]
        out["nose"] = dict(base=round(base, 1), length=round(nose_len, 1), profile=profile)
        _, s, r = body(cfg["fin"])
        out["fin"] = dict(count=len(cfg["fins"]), outline=[[round(float(a), 1), round(float(b), 1)] for a, b in hull(np.c_[s, r])])

    json.dump(out, sys.stdout, indent=1)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main(sys.argv[-2], sys.argv[-1])
