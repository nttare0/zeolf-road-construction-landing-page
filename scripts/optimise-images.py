#!/usr/bin/env python3
"""
Generate responsive WebP variants for the photographs in public/images.

Every image on the page is rendered into a fixed aspect box with object-cover,
so the useful widths are known from the layout: a three-up card is ~453 CSS px
at the widest breakpoint, a two-up product card ~568, a project card ~373, and
the hero photograph is full-bleed. We emit 1x and 2x of the largest real need
rather than keeping 1400px files for 373px slots.

Run from the repo root:  python3 scripts/optimise-images.py
"""
from PIL import Image
import os, json

SRC = "public/images"
OUT = "public/images/responsive"  # variants never sit next to the sources

# name -> widths to emit (device pixels). Largest slot each image appears in,
# doubled for retina, capped against the source so nothing is invented.
PLAN = {
    # name                widths to emit (device px)   slot it serves
    # Every photograph on the site is Zeolf's own: shot on site in Kigali.
    "urban-highway":      [480, 960],        # division card
    "rural-feeder":       [480, 720],        # division card
    "grader":             [480, 960],        # division card       # division card, sourced photograph
    "hma-asphalt":        [400, 960, 1200],  # product card: 390 / 720 / 568
    "hsp-desiccant":      [400, 800],        # 3:4 source, tall product panel
    "dipa-liquid":        [400, 800],
    "coal-chemical":      [400, 800],
    # Photographs of Zeolf's own sites, cropped to the 4:3 project card.
    "project-asphalt-hardstand": [400, 800],
    "project-lime-subgrade":     [400, 800],   # source is 810px wide
    "project-formation":         [400, 800],
    # The first-screen photograph: a tall panel beside the headline, so it is
    # asked for at 2x of the ~560px column, capped at the source width.
    "hero-subgrade":      [480, 810],
    # The smaller frame that sits against it: a quarter of the column, so 2x is
    # only 480 wide, but the same file is used at tablet width.
    "hero-formation":     [480, 960],
}

# Per-image webp quality. Every file takes 82 except the two first-screen
# photographs: they are displayed at ~528 CSS px from an 810/960 source, so the
# browser is downscaling before it paints, and a heavier encoder setting would
# spend bytes on detail that never reaches the screen.
QUALITY = {
    "hero-subgrade": 78,
    "hero-formation": 78,
}

# The site needs to know which variant files exist: it uses the widest one as
# the plain src for browsers that ignore srcSet. Two hand-kept copies of this
# list drifted once already, and the page ended up pointing at a file the last
# run never wrote, so the plan is exported and the front end imports it.
MANIFEST = "src/lib/imageVariants.json"

def source_for(name):
    for ext in (".webp", ".jpg", ".jpeg", ".png"):
        p = os.path.join(SRC, name + ext)
        if os.path.exists(p):
            return p
    raise FileNotFoundError(name)

planned = {}
for name, widths in PLAN.items():
    src = source_for(name)
    with Image.open(src) as probe:
        source_width = probe.width
    # A width above the source would be silently capped, so record the widths
    # that will actually be written, not the ones we asked for.
    planned[name] = sorted({min(w, source_width) for w in widths})
with open(MANIFEST, "w") as f:
    json.dump(planned, f, indent=2)
    f.write("\n")

report = {}
for name, widths in PLAN.items():
    src = source_for(name)
    im = Image.open(src).convert("RGB")
    emitted = []
    for w in widths:
        if w > im.width:
            w = im.width
        h = round(im.height * w / im.width)
        os.makedirs(OUT, exist_ok=True)
        out = os.path.join(OUT, f"{name}-{w}.webp")
        im.resize((w, h), Image.LANCZOS).save(out, "WEBP", quality=QUALITY.get(name, 82), method=6)
        emitted.append((w, h, os.path.getsize(out)))
    # largest variant doubles as the plain src for browsers ignoring srcset
    biggest = os.path.join(OUT, f"{name}-{emitted[-1][0]}.webp")
    report[name] = {
        "source": (im.width, im.height, os.path.getsize(src)),
        "variants": emitted,
        "src": "/images/responsive/" + os.path.basename(biggest),
    }

for k, v in report.items():
    sw, sh, ss = v["source"]
    vs = ", ".join(f"{w}w/{s//1024}K" for w, h, s in v["variants"])
    print(f"{k:22} src {sw}x{sh} {ss//1024:4d}K  ->  {vs}")

total_old = sum(v["source"][2] for v in report.values())
total_new = sum(s for v in report.values() for _, _, s in v["variants"])
print(f"\nsources {total_old/1024:.0f}K -> all variants {total_new/1024:.0f}K")
json.dump(report, open("/tmp/image-plan.json", "w"), indent=1)
