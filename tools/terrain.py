"""Bake an 8 km ridge and ground profile from Mapzen Skadi N37E126, 1 arcsecond.

Usage from the project root: python tools/terrain.py N37E126.hgt.gz
The terrain model is an approximation for rendering, never a survey.
"""
import gzip
import json
import sys
from pathlib import Path
import numpy as np

PITCH = 64
HALF = 62
ORIGIN = 34
OUT = Path(__file__).resolve().parents[1] / "data" / "elevation.json"


def smooth(t):
    a = np.clip(t, 0, 1)
    return a * a * (3 - 2 * a)


def bake(file):
    raw = np.frombuffer(gzip.decompress(Path(file).read_bytes()), ">i2").reshape((3601, 3601))
    x, z = np.meshgrid(*([np.arange(-HALF, HALF + 1) * PITCH] * 2))
    col = np.rint((.95 + x / 88600.) * 3600).astype(int)
    row = np.rint((.726 + z / 111000.) * 3600).astype(int)
    # Remove roof, tree and mast returns on the alluvial plain. Avoid
    # filtering away Chilbosan's spine and the individual hillside spurs.
    s = np.stack([raw[row + j, col + i] for j in range(-3, 4) for i in range(-4, 5)])
    if s.min() < -100:
        raise ValueError("N37E126 contains missing samples inside the game grid")
    low = np.quantile(s, .22, axis=0)
    crest = np.median(np.stack([raw[row + j, col + i]
                                for j in range(-1, 2) for i in range(-1, 2)]), axis=0)
    # Slowly varying longitudinal fall inferred from valley samples. Limit
    # SRTM roof spikes around the tightly spaced apartment groups.
    fall = np.interp(x, [-2400, -1780, -1550, -1330, -1050, -760, -500, -200, 0, 195, 470, 820, 1400],
                    [146, 89, 68, 56, 49.8, 45.1, 41.4, 38, 35.9, 34.0, 32.54, 30.3, 30.0])
    urban = fall + np.clip(low - fall, -3.1, 3.5) * .46
    mix = np.maximum.reduce([smooth((-x - 1290) / 425), smooth((x - 880) / 665),
                             smooth((abs(z + 60) - 790) / 651)])
    outer = low + (crest - low) * smooth((low - 37) / 38) * .91
    h = urban + (outer - urban) * mix
    # Low-pass only across the walkable area. Outlying peaks retain relief.
    for _ in range(3):
        avg = sum(np.roll(h, k, axis=a) for a in (0, 1) for k in (-1, 1)) * .25
        h += (avg - h) * (1 - mix) * .63
    # Reservoir and short stretches of the creek have planar water. The
    # channel descends east, while the southwest tributary drains north.
    creek = np.interp(x, [-1040, -715, -400, 0, 500, 1020], [405, 363, 265, 196, 133, 107])
    wet = (1 - smooth((abs(z - creek) - 52) / 148)) * smooth((x + 1110) / 227) * smooth((1180 - x) / 178)
    drain = np.interp(x, [-1030, -700, -455, 0, 540, 1050], [47.4, 42.5, 40.1, 35.74, 32.22, 29.4])
    h += wet * (drain - h)
    rim = np.hypot(np.maximum(0, abs(x + 512) - 64), np.maximum(0, abs(z + 192) - 128))
    h += (1 - smooth(rim / 163)) * (42.16 - h)
    # Keep the detailed, paw-height Geumgok-ro paving on one datum.
    apron = np.hypot(np.maximum(0, abs(x - 192) - 64), np.maximum(0, abs(z) - 64))
    h += (1 - smooth(apron / 145)) * (ORIGIN - h)
    cm = np.rint((h - ORIGIN) * 100).astype(int)
    body = dict(step=PITCH, datum=ORIGIN, size=len(cm), cm=cm.ravel().tolist())
    OUT.write_text(json.dumps(body, separators=(",", ":")) + "\n", encoding="utf-8")
    print("Elevation", len(cm), "x", len(cm), "min", h.min().round(1), "max", h.max().round(1))


if __name__ == "__main__":
    bake(sys.argv[1])

