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
# `stretch` is the percentile pair mapped onto the tone range, `clarity` is the
# large-radius local-contrast amount, `sat` the chroma multiplier.
PLAN = {
    # Morning haze over a lime-stabilised carriageway: the veil is in the
    # shadows, so this one takes the most clarity and the least chroma lift.
    "hero-subgrade": dict(wb=0.30, stretch=(0.3, 99.3), clarity=0.34, clamp=(0.06, 0.98), sat=1.00, sharpen=(0.8, 45, 4)),
    # Laterite at low sun: red-heavy and darker than it looked. Balance the cast
    # part of the way back and lift the shadows; leave the warmth alone.
    "hero-formation": dict(wb=0.10, stretch=(0.3, 99.5), clarity=0.30, clamp=(0.04, 0.99), sat=1.00, sharpen=(0.8, 42, 4)),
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
        clipped = np.clip((lum - lo) / (hi - lo), 0.0, 1.0)
        gain = np.where(lum > 1e-4, clipped / np.maximum(lum, 1e-4), 1.0)
        gain = np.clip(gain, 0.0, 3.0)
        rgb = np.clip(rgb * gain[..., None], 0.0, 1.0)

    # 3. Local contrast, applied to luminance only so hues do not shift.
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    boosted = local_contrast(lum, p["clarity"])
    rgb = np.clip(rgb * (boosted / np.maximum(lum, 1e-4))[..., None], 0.0, 1.0)

    # 4. Chroma lift around the pixel's own luminance.
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    rgb = np.clip(lum[..., None] + (rgb - lum[..., None]) * p["sat"], 0.0, 1.0)

    out = Image.fromarray((np.clip(rgb, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), mode="RGB")

    # Capture sharpen, small radius, so it reads as a lens not a filter.
    radius, percent, threshold = p["sharpen"]
    out = out.filter(ImageFilter.UnsharpMask(radius=radius, percent=percent, threshold=threshold))
    return out


def main() -> int:
    dry = "--dry-run" in sys.argv
    for name, params in PLAN.items():
        path = f"public/images/{name}.jpg"
        if not os.path.exists(path):
            print(f"[skip] {path} missing")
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
        after.save(path, "JPEG", quality=88, subsampling=1, optimize=True, progressive=True)
        print(f"[ok] {name}: {before.size[0]}x{before.size[1]}, {os.path.getsize(path) // 1024}K")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
