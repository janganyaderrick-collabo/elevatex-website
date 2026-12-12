"""Experiment: rebuild the ElevateX logo as an SVG and measure how close it is to the artwork.

    PYTHONPATH=.py python3 scripts/logo/rebuild_svg_experiment.py      (needs Pillow, NumPy, SciPy, scikit-image)

Writes public/brand/elevatex-logo-rebuild.svg. The shapes are traced (outlines, no live text)
from the clean master (public/brand/elevatex-logo-master.png); colours are gradients fitted to the
artwork. The site does NOT use this file: see docs/HANDOFF.md for the comparison result.
"""
import os

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import measure

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BRAND = os.path.join(ROOT, "public", "brand")

img = np.asarray(Image.open(os.path.join(BRAND, "elevatex-logo-master.png")).convert("RGBA")).astype(float)
H, W, _ = img.shape
alpha = img[..., 3] / 255
rgb = img[..., :3]

# Regions: monogram | divider | wordmark ("ElevateX" above, TECHNOLOGIES below).
cols = (alpha > 0.5).sum(0)
empty = np.nonzero(cols == 0)[0]
runs, start = [], empty[0]
for a, b in zip(empty, empty[1:]):
    if b != a + 1:
        runs.append((start, a))
        start = b
runs.append((start, empty[-1]))
gaps = [r for r in runs if r[1] - r[0] >= 20 and 0 < r[0] and r[1] < W - 1]
mono_end, div_start = gaps[0][0], gaps[0][1] + 1   # gap between the monogram and the divider
div_end, word_start = gaps[1][0], gaps[1][1] + 1   # gap between the divider and the wordmark
rows = (alpha[:, word_start:] > 0.5).sum(1)
rgaps = np.nonzero(rows == 0)[0]
mid = rgaps[rgaps > H * 0.4]
tech_top = mid[np.nonzero(np.diff(mid) > 1)[0][0]] + 1  # end of the gap between "ElevateX" and TECHNOLOGIES

regions = {
    "mono": (slice(0, H), slice(0, mono_end)),
    "divider": (slice(0, H), slice(div_start - 2, div_end + 2)),
    "word": (slice(0, tech_top), slice(word_start, W)),
    "tech": (slice(tech_top, H), slice(word_start, W)),
}


def region_mask(name):
    m = np.zeros((H, W), bool)
    m[regions[name]] = alpha[regions[name]] > 0.5
    return m


def path_for(mask, tol=1.2):
    padded = np.pad(mask.astype(float), 1)
    d = []
    for c in measure.find_contours(padded, 0.5):
        c = measure.approximate_polygon(c, tol) - 1
        if len(c) < 3:
            continue
        d.append("M" + " L".join(f"{p[1]:.1f} {p[0]:.1f}" for p in c) + " Z")
    return " ".join(d)


def fit_gradient(mask, axis):
    """Average colour in 6 bands along x (axis 1) or y (axis 0) inside the mask."""
    ys, xs = np.nonzero(mask)
    coord = xs if axis == 1 else ys
    lo, hi = coord.min(), coord.max()
    stops = []
    for i in range(6):
        a, b = lo + (hi - lo) * i / 6, lo + (hi - lo) * (i + 1) / 6
        sel = (coord >= a) & (coord <= b)
        col = rgb[ys[sel], xs[sel]].mean(0)
        stops.append((i / 5, "#%02x%02x%02x" % tuple(int(v) for v in col)))
    return lo, hi, stops


defs, body = [], []
specs = [("mono", 1), ("divider", 0), ("word", 0), ("tech", 0)]
for name, axis in specs:
    m = region_mask(name)
    if name == "word":
        # The final X has its own blue-cyan-purple gradient; "Elevate" is white with grey shading.
        lab, n = ndi.label(m)
        last = lab[:, np.nonzero(m.any(0))[0].max()].max()
        x_mask = lab == last
        for sub, sm, ax in (("word", m & ~x_mask, 0), ("x", x_mask, 1)):
            lo, hi, stops = fit_gradient(sm, ax)
            gid = f"g-{sub}"
            x1, y1, x2, y2 = (lo, 0, hi, 0) if ax == 1 else (0, lo, 0, hi)
            defs.append(f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'
                        + "".join(f'<stop offset="{o:.2f}" stop-color="{c}"/>' for o, c in stops) + "</linearGradient>")
            body.append(f'<path fill="url(#{gid})" fill-rule="evenodd" d="{path_for(sm)}"/>')
        continue
    lo, hi, stops = fit_gradient(m, axis)
    gid = f"g-{name}"
    x1, y1, x2, y2 = (lo, 0, hi, 0) if axis == 1 else (0, lo, 0, hi)
    defs.append(f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'
                + "".join(f'<stop offset="{o:.2f}" stop-color="{c}"/>' for o, c in stops) + "</linearGradient>")
    body.append(f'<path fill="url(#{gid})" fill-rule="evenodd" d="{path_for(m)}"/>')

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
       f'<title>ElevateX Technologies (experimental vector rebuild, not used on the site)</title>'
       f'<defs>{"".join(defs)}</defs>{"".join(body)}</svg>')
out = os.path.join(BRAND, "elevatex-logo-rebuild.svg")
with open(out, "w") as f:
    f.write(svg)
print("wrote", out, len(svg) // 1024, "KB", "regions", {k: (v[1].start, v[1].stop) for k, v in regions.items()})
