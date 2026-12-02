#!/usr/bin/env python3
"""
Clear up an on-site photograph without changing what it shows.

The photographs in `public/images` are shot on a phone, on a building site, in
whatever light the day offered: the subgrade frame is veiled by morning haze,
the laterite one was taken into a low sun. Neither is wrong — they are evidence,
and the scene has to stay the scene. What they need is the same four things a
camera raw converter would do, in the same order:

  1. White balance, pulled toward neutral by a fraction, never all the way.
  2. Tone: the darkest and lightest useful percentiles spread over the range.
  3. Local contrast — a large-radius unsharp mask on luminance — which is what
     removes a haze veil without touching the subject.
  4. A light chroma lift and a small capture sharpen.

Nothing here moves, crops, retouches or invents a pixel's content: the framing
is byte-for-byte the same and every object in the frame is the object that was
photographed. Parameters are per photograph, because the frames were taken in
different light.

Run from the repo root:  python3 scripts/enhance-photos.py
Then regenerate the responsive variants:  python3 scripts/optimise-images.py
"""
from PIL import Image, ImageFilter
import numpy as np
import os
import sys

# name -> parameters. `wb` blends toward a neutral cast (0 = untouched),
# `stretch` is the percentile pair mapped onto the tone range and `amount` how
# much of that stretch is applied (1.0 crushes every shadow to black, which is
# how the first pass came out darker than the frame it started from), `lift`
# opens the shadows back up, `clarity` is the large-radius local-contrast
# amount, `sat` the chroma multiplier.
PLAN = {
    # The first screen. Morning haze over a lime-stabilised carriageway: the
    # veil is in the shadows, so this one takes the most smoothing and the least
    # chroma lift, and the headroom the surface needs on a 528px panel.
    "hero-subgrade": dict(wb=0.15, stretch=(0.5, 99.2), amount=0.55, lift=1.22, smooth=1.00, clarity=0.06, sat=1.00, sharpen=(0.6, 15, 10)),
    # Laterite at low sun: red-heavy and darker than it looked. Balance the cast
    # part of the way back and lift the shadows; leave the warmth alone.
    "hero-formation": dict(wb=0.10, stretch=(0.5, 99.4), amount=0.55, lift=1.16, smooth=0.55, clarity=0.14, sat=1.00, sharpen=(0.7, 30, 6)),

    # Everything below is shown small (373–568px in a card), so the pass is
    # gentler: less clarity, more shadow lift where the frame was shot into
    # failing light, and smoothing only where a card would show grain.
    "urban-highway": dict(wb=0.20, stretch=(0.4, 99.3), amount=0.55, lift=1.34, smooth=0.45, clarity=0.16, sat=1.02, sharpen=(0.7, 32, 6)),
    "hma-asphalt": dict(wb=0.20, stretch=(0.4, 99.3), amount=0.55, lift=1.30, smooth=0.40, clarity=0.15, sat=1.02, sharpen=(0.7, 32, 6)),
    "rural-feeder": dict(wb=0.22, stretch=(0.4, 99.2), amount=0.55, lift=1.16, smooth=0.30, clarity=0.20, sat=1.00, sharpen=(0.7, 34, 6)),
    "grader": dict(wb=0.15, stretch=(0.4, 99.4), amount=0.50, lift=1.12, smooth=0.30, clarity=0.14, sat=1.02, sharpen=(0.7, 30, 6)),
    "hsp-desiccant": dict(wb=0.12, stretch=(0.4, 99.5), amount=0.45, lift=1.08, smooth=0.25, clarity=0.10, sat=1.00, sharpen=(0.6, 26, 6)),
    "dipa-liquid": dict(wb=0.10, stretch=(0.4, 99.6), amount=0.45, lift=1.04, smooth=0.25, clarity=0.10, sat=1.00, sharpen=(0.6, 26, 6)),
    "coal-chemical": dict(wb=0.12, stretch=(0.4, 99.4), amount=0.50, lift=1.20, smooth=0.30, clarity=0.12, sat=1.02, sharpen=(0.6, 28, 6)),
    "project-asphalt-hardstand": dict(wb=0.25, stretch=(0.4, 99.2), amount=0.55, lift=1.55, smooth=0.50, clarity=0.16, sat=1.04, sharpen=(0.7, 32, 6)),
    "project-lime-subgrade": dict(wb=0.12, stretch=(0.4, 99.3), amount=0.50, lift=1.16, smooth=0.35, clarity=0.14, sat=1.00, sharpen=(0.7, 30, 6)),
    "project-formation": dict(wb=0.10, stretch=(0.4, 99.4), amount=0.50, lift=1.14, smooth=0.35, clarity=0.13, sat=1.00, sharpen=(0.7, 30, 6)),
}


def local_contrast(lum: np.ndarray, amount: float) -> np.ndarray:
    """Unsharp mask on luminance at a radius that spans a scene feature."""
    h, w = lum.shape
    radius = max(8.0, min(h, w) / 28.0)
    base = np.asarray(
        Image.fromarray((np.clip(lum, 0.0, 1.0) * 255).astype(np.uint8), mode="L").filter(
            ImageFilter.GaussianBlur(radius)
        ),
        dtype=np.float32,
    ) / 255.0
    return np.clip(lum + amount * (lum - base), 0.0, 1.0)


def surface_smooth(rgb: np.ndarray, strength: float, radius: float = 1.4) -> np.ndarray:
    """
    Flatten gravel grain without softening the edges that carry the picture.

    A gaussian of the whole frame would blur the kerb line into the road; this
    blurs it, then keeps the blur only where the frame was already flat, weighed
    by how far each pixel sits from that blur. Flat tarmac gets smoothed, the
    kerb, the plants and the house edges keep their line.
    """
    if strength <= 0:
        return rgb
    chan = [
        np.asarray(
            Image.fromarray((np.clip(rgb[..., i], 0, 1) * 255).astype(np.uint8), mode="L").filter(
                ImageFilter.GaussianBlur(radius)
            ),
            dtype=np.float32,
        ) / 255.0
        for i in range(3)
    ]
    blurred = np.stack(chan, axis=-1)
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    blur_lum = blurred @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    edge = np.abs(lum - blur_lum)
    weight = np.clip(1.0 - edge * 12.0, 0.0, 1.0) * strength
    return np.clip(rgb * (1.0 - weight[..., None]) + blurred * weight[..., None], 0.0, 1.0)


def enhance(img: Image.Image, p) -> Image.Image:
    rgb = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0

    # 1. White balance: gray-world gains, blended toward neutral.
    means = rgb.reshape(-1, 3).mean(axis=0)
    gains = means.mean() / np.maximum(means, 1e-6)
    gains = np.clip(gains, 0.8, 1.25)
    gains = 1.0 + (gains - 1.0) * p["wb"]
    rgb = np.clip(rgb * gains, 0.0, 1.0)

    # 2. Tone: spread the useful percentiles, then lift the shadows gently.
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    lo = np.percentile(lum, p["stretch"][0])
    hi = np.percentile(lum, p["stretch"][1])
    if hi > lo:
        spread = np.clip((lum - lo) / (hi - lo), 0.0, 1.0)
        # Partial application: a full stretch pins the darkest 0.5% to black,
        # which is what made the first pass read darker than the photograph.
        target = lum + p["amount"] * (spread - lum)
        gain = np.where(lum > 1e-4, target / np.maximum(lum, 1e-4), 1.0)
        gain = np.clip(gain, 0.0, 3.0)
        rgb = np.clip(rgb * gain[..., None], 0.0, 1.0)

    # Open the shadows without touching the whites: 1 - (1 - x)^lift keeps 1.0
    # at 1.0 and moves everything under it up, most at the bottom.
    rgb = np.clip(1.0 - np.power(1.0 - rgb, p["lift"]), 0.0, 1.0)

    # 3. Surface smoothing: the gravel grain of a fresh laterite surface reads
    #    as noise on a screen at 528px wide, so ease it before adding anything
    #    back. Selective, so kerbs and plants keep their edges.
    rgb = surface_smooth(rgb, p.get("smooth", 0.0))

    # 4. Local contrast, applied to luminance only so hues do not shift.
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    boosted = local_contrast(lum, p["clarity"])
    rgb = np.clip(rgb * (boosted / np.maximum(lum, 1e-4))[..., None], 0.0, 1.0)

    # 5. Chroma lift around the pixel's own luminance.
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    rgb = np.clip(lum[..., None] + (rgb - lum[..., None]) * p["sat"], 0.0, 1.0)

    out = Image.fromarray((np.clip(rgb, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB")

    # Capture sharpen, small radius, so it reads as a lens not a filter.
    radius, percent, threshold = p["sharpen"]
    out = out.filter(ImageFilter.UnsharpMask(radius=radius, percent=percent, threshold=threshold))
    return out


def source_path(name: str) -> str | None:
    for ext in (".jpg", ".jpeg", ".webp", ".png"):
        candidate = f"public/images/{name}{ext}"
        if os.path.exists(candidate):
            return candidate
    return None


def main() -> int:
    dry = "--dry-run" in sys.argv
    # `--only a,b` re-runs a subset. The pass is not idempotent — a second run
    # would lift shadows that were already lifted — so the whole file is redone
    # from the camera originals, or only the names given here are.
    only = None
    for arg in sys.argv[1:]:
        if arg.startswith("--only="):
            only = set(arg.split("=", 1)[1].split(","))
    for name, params in PLAN.items():
        if only is not None and name not in only:
            continue
        path = source_path(name)
        if path is None:
            print(f"[skip] {name}: no source")
            continue
        with Image.open(path) as probe:
            before = probe.convert("RGB").copy()
        after = enhance(before, params)
        lo, hi = np.asarray(after, dtype=np.float32).min(), np.asarray(after, dtype=np.float32).max()
        if dry:
            print(f"[dry] {name}: {before.size[0]}x{before.size[1]} -> range {lo:.0f}-{hi:.0f}")
            continue
        # 88, not 92: the webp variants are what ship, and 92 was spending
        # 200 kB of source JPEG on detail the encoder was about to discard.
        # `grader` arrived as a webp, so it stays one rather than gaining a
        # duplicate .jpg beside it.
        if path.lower().endswith(".webp"):
            after.save(path, "WEBP", quality=88, method=6)
        else:
            after.save(path, "JPEG", quality=88, subsampling=1, optimize=True, progressive=True)
        print(f"[ok] {name}: {before.size[0]}x{before.size[1]}, {os.path.getsize(path) // 1024}K")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
