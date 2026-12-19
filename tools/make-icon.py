# Builds the app icon: deep green pebbled leather with small gold-foil lettering.
# Usage: python3 tools/make-icon.py <font.ttf> <out-prefix> [variant] [scale] [texture]
#   variant: serif (default) | sans | stitch
# Writes <out-prefix>-1024.png, -512, -192, -180. Fonts are not in the repo
# (use any OFL font, for example Cinzel or Barlow Condensed from Google Fonts).
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

N = 1024
rng = np.random.default_rng(7)


def worley(n, cell):
    """F1 and F2 distances to jittered points on a grid (pebble grain)."""
    g = n // cell + 2
    jit = rng.random((g, g, 2))
    gyi, gxi = np.mgrid[0:g, 0:g]
    px, py = (gxi + jit[..., 0]) * cell, (gyi + jit[..., 1]) * cell  # [gy, gx]
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    cx, cy = (xx // cell).astype(int), (yy // cell).astype(int)
    d = []
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            ix, iy = np.clip(cx + dx, 0, g - 1), np.clip(cy + dy, 0, g - 1)
            d.append(np.hypot(xx - px[iy, ix], yy - py[iy, ix]))
    d = np.sort(np.stack(d), axis=0)
    return d[0], d[1]


def leather(tex=1.0):
    f1, f2 = worley(N, 15)
    crease = np.clip((f2 - f1) / 6.0, 0, 1)  # 0 in the creases, 1 on pebble tops
    h = crease ** 0.6
    f1b, f2b = worley(N, 38)  # larger, softer undulation
    h = h * 0.8 + np.clip((f2b - f1b) / 18.0, 0, 1) * 0.2
    h = np.array(Image.fromarray((h * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)), np.float32) / 255
    gy, gx = np.gradient(h)
    shade = np.clip(0.5 + (-gx - gy) * 5.0 * tex, 0, 1)  # light from top left
    fine = rng.normal(0, 1, (N, N)).astype(np.float32)
    fine = np.array(Image.fromarray(np.clip(128 + fine * 30, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255 - 0.5
    base = np.array([16, 44, 31], np.float32)  # deep green
    yy, xx = np.mgrid[0:N, 0:N] / N
    vig = 1.06 - 0.38 * (((xx - 0.42) ** 2 + (yy - 0.38) ** 2) ** 0.5)
    lum = (0.66 - 0.2 * (tex - 1) + 0.55 * tex * shade + 0.14 * tex * h + 0.06 * fine) * vig
    img = base[None, None, :] * lum[..., None]
    return np.clip(img, 0, 255), h


def gold_fill(mask, h):
    yy = np.mgrid[0:N, 0:N][0] / N
    a = np.array([246, 224, 160], np.float32)
    b = np.array([170, 132, 66], np.float32)
    t = (np.sin(yy * 9.0 + 0.6) * 0.5 + 0.5)[..., None]
    col = a * t + b * (1 - t)
    col *= (0.86 + 0.22 * h)[..., None]  # foil sits in the grain
    return col


def text_mask(lines):
    m = Image.new('L', (N, N), 0)
    d = ImageDraw.Draw(m)
    total = sum(l[2] for l in lines)
    y = (N - total) / 2
    for txt, font, hgt, track in lines:
        w = sum(d.textlength(c, font=font) for c in txt) + track * (len(txt) - 1)
        x = (N - w) / 2
        for c in txt:
            d.text((x, y), c, font=font, fill=255)
            x += d.textlength(c, font=font) + track
        y += hgt
    return m


def main():
    font, out = sys.argv[1], sys.argv[2]
    variant = sys.argv[3] if len(sys.argv) > 3 else 'serif'
    scale = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0  # lettering size, sans only
    tex = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0  # grain depth
    img, h = leather(tex)
    if variant == 'sans':
        k = scale
        lines = [('BB', ImageFont.truetype(font, round(174 * k)), round(202 * k), round(30 * k)), ('PORTFOLIO', ImageFont.truetype(font, round(47 * k)), round(58 * k), round(16 * k))]
    else:
        big = ImageFont.truetype(font, 136)
        try:
            big.set_variation_by_axes([600])
        except Exception:
            pass
        small = ImageFont.truetype(font, 36)
        lines = [('BB', big, 165, 18), ('PORTFOLIO', small, 46, 13)]
    m = text_mask(lines)
    if variant == 'stitch':
        d = ImageDraw.Draw(m)
        inset, dash, gap = 92, 22, 14
        for side in range(4):
            p = inset
            while p < N - inset - dash:
                if side == 0: d.line([(p, inset), (p + dash, inset)], fill=150, width=5)
                if side == 1: d.line([(p, N - inset), (p + dash, N - inset)], fill=150, width=5)
                if side == 2: d.line([(inset, p), (inset, p + dash)], fill=150, width=5)
                if side == 3: d.line([(N - inset, p), (N - inset, p + dash)], fill=150, width=5)
                p += dash + gap
    ma = np.array(m.filter(ImageFilter.GaussianBlur(0.7)), np.float32) / 255
    # Deboss: dark lip below right, light lip above left
    sh = np.array(m.filter(ImageFilter.GaussianBlur(2.5)), np.float32) / 255
    dark = np.roll(np.roll(sh, 3, 0), 2, 1)
    lite = np.roll(np.roll(sh, -2, 0), -1, 1)
    img = img * (1 - 0.45 * np.clip(dark - ma, 0, 1))[..., None]
    img = img + 14 * np.clip(lite - ma, 0, 1)[..., None]
    gold = gold_fill(ma, h)
    stitch_soft = 0.85 if variant == 'stitch' else 1.0
    img = img * (1 - ma[..., None] * stitch_soft) + gold * ma[..., None] * stitch_soft
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB')
    im.save(out + '-1024.png')
    for s in (512, 192, 180):
        im.resize((s, s), Image.LANCZOS).save(out + '-%d.png' % s, optimize=True)


if __name__ == '__main__':
    main()
