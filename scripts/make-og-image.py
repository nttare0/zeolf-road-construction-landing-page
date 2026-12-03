#!/usr/bin/env python3
"""
Draw the picture a link to this site shows before anyone opens it.

`og:image` used to be a photograph. A photograph is the wrong thing here: at
the size a chat client renders it — roughly 400 px wide, beside somebody's
message — a road reads as an anonymous road, and the one thing the card has to
say is who is speaking. So the card is the mark and the name, drawn from the
same geometry the navbar uses rather than redrawn.

Nothing about it is eyeballed from a screenshot:

  - the mark is the path from src/components/ZeolfLogo.tsx, scaled up and
    stroked at the same proportions (3.4 units of stroke on an 84-unit box);
  - the wordmark is the site's own Inter, instanced from the variable font in
    public/fonts at weight 600, tracking set to 0.16em as in the lockup;
  - the colour is the site's ink (#1d1d1f) and secondary grey (#6e6e73) on
    Gallery White, the same three values the canvas uses.

Rendered at 3x and downsampled, because Pillow's stroked polylines are drawn
without antialiasing and a 9 px rule cut at 1x leaves visible steps.

Output is PNG, not WebP: every scrapers' bot is not a browser. WhatsApp,
Facebook, LinkedIn, Slack and iMessage all read PNG and JPEG; several do not
read WebP at all, and a card that fails to decode is a preview with no picture.

Run from the repo root:  python3 scripts/make-og-image.py
Needs: pillow, fonttools, brotli.
"""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont
import io
import os

W, H = 1200, 630          # the 1.91:1 that og:image and summary_large_image want
SCALE = 3                 # supersample, then downsample
INK = (29, 29, 31)        # #1d1d1f — the site's text colour
GREY = (110, 110, 115)    # #6e6e73 — the site's secondary text
RULE = (210, 210, 215)    # #d2d2d7 — the site's hairline
WHITE = (255, 255, 255)

FONT_SRC = "public/fonts/inter-latin-opsz.woff2"
OUT = "public/images/og-zeolf.png"

# The mark, exactly as src/components/ZeolfLogo.tsx draws it (mark-only
# variant: viewBox "6 0 84 60", same path, strokeWidth 3.4).
MARK = [(10.27, 4.0), (86.0, 14.44), (10.0, 57.25), (43.99, 21.93)]
MARK_STROKE = 3.4
MARK_BOX = (6.0, 0.0, 84.0, 60.0)

NAME = "ZEOLF"
TAGLINE = "Connecting Every Horizon."
TRACKING = 0.16           # em, as the lockup sets its wordmark


def instance(weight: int, optical_size: int) -> ImageFont.FreeTypeFont:
    """The site's Inter, pinned to one weight and optical size, at 1 px/em."""
    font = TTFont(FONT_SRC)
    font = instantiateVariableFont(font, {"wght": weight, "opsz": optical_size})
    buf = io.BytesIO()
    font.flavor = None
    font.save(buf)
    buf.seek(0)
    return buf


def load(weight: int, size: int, opsz: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(instance(weight, opsz), size)


def tracked_width(font, text, tracking):
    return sum(font.getlength(c) for c in text) + tracking * (len(text) - 1)


def draw_tracked(draw, xy, text, font, tracking, fill):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += font.getlength(ch) + tracking


def main():
    canvas = Image.new("RGB", (W * SCALE, H * SCALE), WHITE)
    draw = ImageDraw.Draw(canvas)

    # ---- the mark -------------------------------------------------------
    # Scale so the path is 200 px wide on the finished card.
    path_w = max(x for x, _ in MARK) - min(x for x, _ in MARK)
    k = (200.0 / path_w) * SCALE
    cx = W * SCALE / 2
    # Vertically: the mark owns the band 132..272 on the finished card
    # (proportional to the 630 it sits in), and the path is not centred in its
    # own viewBox, so the offset is computed from the path's own top edge.
    top = 132.0 * SCALE

    def project(pt):
        x, y = pt
        return (cx + (x - (min(px for px, _ in MARK) + path_w / 2)) * k, top + (y - 4.0) * k)

    pts = [project(p) for p in MARK]
    stroke = int(round(MARK_STROKE * (k / SCALE) * SCALE))
    draw.line(pts + [pts[0]], fill=INK, width=stroke, joint="curve")
    # Pillow's line caps are square; the lockup asks for round ones, so a disc
    # at each vertex puts the round join back.
    for (px, py) in pts:
        r = stroke / 2
        draw.ellipse([px - r, py - r, px + r, py + r], fill=INK)

    # ---- the name -------------------------------------------------------
    name_font = load(600, 92 * SCALE, 32)
    name_w = tracked_width(name_font, NAME, TRACKING * 92 * SCALE)
    name_top = 320 * SCALE
    # Cap height is what the eye aligns to, so measure the drawn glyphs
    # rather than trusting the ascent.
    bbox = name_font.getbbox(NAME)
    draw_tracked(
        draw,
        (cx - name_w / 2, name_top - bbox[1]),
        NAME,
        name_font,
        TRACKING * 92 * SCALE,
        INK,
    )

    # ---- hairline and line ----------------------------------------------
    rule_w = 240 * SCALE
    rule_y = 447 * SCALE
    draw.line([(cx - rule_w / 2, rule_y), (cx + rule_w / 2, rule_y)], fill=RULE, width=SCALE)

    tag_font = load(400, 27 * SCALE, 28)
    tag_w = tag_font.getlength(TAGLINE)
    tag_box = tag_font.getbbox(TAGLINE)
    draw.text((cx - tag_w / 2, 482 * SCALE - tag_box[1]), TAGLINE, font=tag_font, fill=GREY)

    og = canvas.resize((W, H), Image.LANCZOS)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    og.save(OUT, "PNG", optimize=True)
    print(f"{OUT}  {og.width}x{og.height}  {os.path.getsize(OUT)} bytes")


if __name__ == "__main__":
    main()
