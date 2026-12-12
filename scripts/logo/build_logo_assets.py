"""Build every ElevateX logo asset from the official artwork.

    Source (never edited): public/brand/elevatex-logo-source.png  (3920 x 800, logo on dark navy
    with glowing light streaks above and below)

    Run from the repository root (needs Pillow, NumPy and SciPy, not project dependencies):
        python3 -m pip install --target .py pillow numpy scipy
        PYTHONPATH=.py python3 scripts/logo/build_logo_assets.py

It writes:
    public/brand/elevatex-logo-master.png       clean transparent full lockup, full resolution
    public/brand/elevatex-mark-master.png       clean transparent EX monogram, square
    public/brand/elevatex-logo-{288,576,864,1296}.{webp,png}   full lockup (1x, 2x, 3x of the header and footer size, plus one larger)
    public/brand/elevatex-mark-{48,96,144,288,432}.{webp,png}  monogram (1x, 2x, 3x of 48px, plus larger for the Services tile)
    src/app/favicon.ico (16, 32, 48), public/brand/favicon-{16,32}.png,
    public/brand/icon-{192,512}.png, public/brand/apple-touch-icon.png (180, navy, padded)
    public/brand/og-image.jpg                   1200 x 630 social sharing image
    src/components/brand/logoAssets.ts          sizes for the Logo component

How the background is removed (the artwork has no transparency of its own):
  * Wordmark, TECHNOLOGIES and divider: opacity follows brightness (white type on navy), with a
    smooth ramp so the anti-aliased edges stay soft.
  * EX monogram: its glossy shapes are saturated (blue channel about 250) with crisp edges, while
    light bloom is baked around three of its corners. A solid mask of the shapes is built (bright
    core, closed and hole-filled) and only a 2 px anti-aliased edge is kept around it, so the bloom
    is dropped. Two bloom bumps fused to straight edges are clipped back to the edge line measured
    from the clean parts of the same edge.
  * The horizontal light streaks right of the divider are removed by row, plus a thin leftover
    under TECHNOLOGIES.
  * Colour is un-mixed from the navy background, so edges carry no dark fringe.
"""
import json
import os

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BRAND = os.path.join(ROOT, "public", "brand")
SRC = os.path.join(BRAND, "elevatex-logo-source.png")
NAVY_SRC = np.array([0, 5, 28.0])  # the artwork's background colour
NAVY_SITE = (11, 15, 26)  # #0B0F1A


def ramp(m, lo, hi):
    r = np.clip((m - lo) / (hi - lo), 0, 1)
    return r * r * (3 - 2 * r)


def cut_out():
    im = np.asarray(Image.open(SRC).convert("RGB")).astype(float)
    H, W, _ = im.shape
    m = im.max(2)

    # Divider: the first tall run of bright columns between the monogram and the wordmark.
    counts = (m > 110).sum(0)
    div = []
    for x in range(1200, 1500):
        if counts[x] > 300:
            div.append(x)
        elif div:
            break
    dx0, dx1 = div[0] - 6, div[-1] + 6

    # Wordmark, TECHNOLOGIES, divider.
    a = ramp(m, 165, 225)

    # Monogram.
    yy, xx = np.mgrid[0:H, 0:W]
    core = (m >= 235) & (xx < dx0)
    core = ndi.binary_closing(core, structure=np.ones((5, 5)), iterations=2)
    core = ndi.binary_fill_holes(core)
    lab, n = ndi.label(core)
    sizes = ndi.sum(core, lab, range(1, n + 1))
    core = np.isin(lab, 1 + np.nonzero(sizes > 2000)[0])
    # Bloom bumps fused to straight edges, clipped to the measured edge lines.
    tri_line = 959 + (yy - 470) * (1253 - 959) / (755 - 470)  # hypotenuse of the lower-right triangle
    core &= ~((yy >= 490) & (yy <= 620) & (xx >= 900) & (xx < 1300) & (xx > tri_line + 2))
    core &= ~((xx >= 230) & (xx < 640) & (yy < 110))  # top edge of the E (white rim at y ~112)
    ell = ((xx - 232) / 158.0) ** 2 + ((yy - 252) / 141.0) ** 2  # its rounded top-left corner
    core &= ~((xx < 232) & (yy < 252) & (ell > 1.0))
    core &= ~((xx < 70) & (yy >= 252) & (yy < 640))  # left edge of the E (x ~72)
    dist = ndi.distance_transform_edt(~core)
    soft = ndi.gaussian_filter(core.astype(float), 0.7)
    edge = np.where(dist <= 2, ramp(m, 165, 225), 0)
    mono = np.maximum(np.maximum(soft, edge), core.astype(float))
    a[:, :dx0] = mono[:, :dx0]

    # Light streaks right of the divider, above the wordmark and below TECHNOLOGIES.
    a[:150, dx1:] = 0
    a[680:, dx1:] = 0
    band = np.zeros_like(a, bool)
    band[640:700, dx1:] = True
    lab0, _ = ndi.label((a > 0.02) & band)
    for i, sl in enumerate(ndi.find_objects(lab0), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h < 22 and w > 3 * h:
            a[lab0 == i] = 0
    # Tiny specks.
    lab, n = ndi.label(a > 0.02)
    sizes = ndi.sum(a > 0.5, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    keep[1:] = sizes > 40
    a = a * keep[lab]

    # Un-mix colour from the navy background.
    aa = np.maximum(a, 1e-3)[..., None]
    F = np.clip((im - (1 - aa) * NAVY_SRC) / aa, 0, 255)
    F[a <= 0] = 0
    rgba = Image.fromarray(np.dstack([F, a * 255]).astype("uint8"), "RGBA")
    return rgba, a, dx0


def padded(img, pad):
    out = Image.new("RGBA", (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
    out.paste(img, (pad, pad))
    return out


def bbox(alpha, x0=0, x1=None):
    sub = alpha[:, x0:x1]
    ys, xs = np.nonzero(sub > 0.01)
    return x0 + xs.min(), ys.min(), x0 + xs.max() + 1, ys.max() + 1


def resize(img, width):
    # Resize in premultiplied space so transparent pixels never bleed dark colour into edges.
    arr = np.asarray(img).astype(float) / 255
    pre = arr.copy()
    pre[..., :3] *= pre[..., 3:4]
    h = round(img.height * width / img.width)
    chans = [Image.fromarray((pre[..., i] * 255).astype("uint8")).resize((width, h), Image.LANCZOS) for i in range(4)]
    out = np.dstack([np.asarray(c).astype(float) / 255 for c in chans])
    a = out[..., 3:4]
    out[..., :3] = np.where(a > 0, out[..., :3] / np.maximum(a, 1e-6), 0)
    return Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype("uint8"), "RGBA")


def save_pair(img, base):
    img.save(base + ".png", optimize=True)
    img.save(base + ".webp", quality=90, method=6)


def on_navy(mark, size, pad_ratio):
    tile = Image.new("RGBA", (size, size), NAVY_SITE + (255,))
    inner = round(size * (1 - 2 * pad_ratio))
    m = resize(mark, inner)
    tile.alpha_composite(m, ((size - m.width) // 2, (size - m.height) // 2))
    return tile


def main():
    rgba, a, dx0 = cut_out()

    # Full lockup: tight crop with a small even padding (2% of the logo height).
    full = rgba.crop(bbox(a))
    full = padded(full, round(full.height * 0.02))
    full.save(os.path.join(BRAND, "elevatex-logo-master.png"), optimize=True)

    # Monogram: everything left of the divider, square, even padding (6%).
    mk = rgba.crop(bbox(a, 0, dx0))
    side = max(mk.width, mk.height)
    pad = round(side * 0.06)
    sq = Image.new("RGBA", (side + 2 * pad, side + 2 * pad), (0, 0, 0, 0))
    sq.paste(mk, ((sq.width - mk.width) // 2, (sq.height - mk.height) // 2))
    sq.save(os.path.join(BRAND, "elevatex-mark-master.png"), optimize=True)

    full_widths = [288, 576, 864, 1296]
    mark_widths = [48, 96, 144, 288, 432]
    for w in full_widths:
        save_pair(resize(full, w), os.path.join(BRAND, f"elevatex-logo-{w}"))
    for w in mark_widths:
        save_pair(resize(sq, w), os.path.join(BRAND, f"elevatex-mark-{w}"))

    # Favicons from the monogram. Browser-tab sizes keep the mark large and transparent; the
    # app icons and Apple touch icon sit on solid navy with safe padding.
    # Tab icons: the mark fills the full width (the monogram is wider than tall), centred.
    def tab_icon(s):
        m = resize(mk, s)
        t = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        t.alpha_composite(m, (0, (s - m.height) // 2))
        return t

    for s in (16, 32):
        tab_icon(s).save(os.path.join(BRAND, f"favicon-{s}.png"), optimize=True)
    ico = [tab_icon(s) for s in (16, 32, 48)]
    ico[2].save(os.path.join(ROOT, "src", "app", "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])
    for s in (192, 512):
        on_navy(sq, s, 0.08).convert("RGB").save(os.path.join(BRAND, f"icon-{s}.png"), optimize=True)
    on_navy(sq, 180, 0.10).convert("RGB").save(os.path.join(BRAND, "apple-touch-icon.png"), optimize=True)

    # Open Graph image: full logo centred on navy with the site's indigo, cyan and purple aurora.
    W, H = 1200, 630
    y, x = np.mgrid[0:H, 0:W].astype(float)
    base = np.zeros((H, W, 3)) + np.array(NAVY_SITE, float)

    def glow(cx, cy, rx, ry, colour, strength):
        g = np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))[..., None]
        return g * (np.array(colour, float) - base) * strength

    base = base + glow(150, 80, 520, 330, (99, 102, 241), 0.34)  # indigo, top left
    base = base + glow(1150, 300, 420, 360, (168, 85, 247), 0.26)  # purple, right
    base = base + glow(600, 650, 620, 230, (6, 182, 212), 0.22)  # cyan, bottom
    noise = (np.random.default_rng(7).random((H, W, 1)) - 0.5) * 2.0  # dither against banding
    og = Image.fromarray(np.clip(base + noise, 0, 255).astype("uint8"), "RGB").convert("RGBA")
    logo = resize(full, 900)
    og.alpha_composite(logo, ((W - logo.width) // 2, (H - logo.height) // 2))
    og.convert("RGB").save(os.path.join(BRAND, "og-image.jpg"), quality=90, optimize=True, progressive=True)

    # Sizes for the Logo component (aspect ratios of the exported files).
    meta = {
        "full": {"width": full.width, "height": full.height, "widths": full_widths},
        "mark": {"width": sq.width, "height": sq.height, "widths": mark_widths},
    }
    ts = (
        "// Generated by scripts/logo/build_logo_assets.py. Do not edit by hand.\n"
        "// Sizes of the logo masters, so the Logo component can keep the exact aspect ratio.\n\n"
        f"export const logoAssets = {json.dumps(meta, indent=2)} as const;\n"
    )
    os.makedirs(os.path.join(ROOT, "src", "components", "brand"), exist_ok=True)
    with open(os.path.join(ROOT, "src", "components", "brand", "logoAssets.ts"), "w") as f:
        f.write(ts)
    print(json.dumps(meta))


if __name__ == "__main__":
    main()
