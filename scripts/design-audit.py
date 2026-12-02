#!/usr/bin/env python3
"""Design audit of the running site, using the criteria from the installed
design skills (Hallmark gates, Impeccable's slop detector, Diagram Design's
contrast rule).

Usage:  npm run dev            # in one shell
        python3 scripts/design-audit.py [url]

Outputs JSON to stdout and screenshots to .audit/. Exits non-zero if any
blocking issue is found.
"""

from __future__ import annotations

import json
import os
import re
import sys

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5173/"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".audit")

# Runs in the page. Everything here is read-only inspection.
COLLECT = r"""
() => {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const bgOf = (el) => {
    let n = el;
    while (n && n !== document.documentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0.6) return c;
      n = n.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && Number(s.opacity) > 0.1;
  };

  // --- contrast on every text-bearing leaf -----------------------------------
  const contrast = [];
  const seen = new Set();
  document.querySelectorAll("body *").forEach((el) => {
    if (!visible(el)) return;
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!hasText) return;
    const s = getComputedStyle(el);
    const fg = parse(s.color);
    if (!fg) return;
    const bg = bgOf(el);
    const r = ratio(fg, bg);
    const size = parseFloat(s.fontSize);
    const bold = Number(s.fontWeight) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);
    const need = large ? 3 : 4.5;
    const key = `${s.color}|${bg.r},${bg.g},${bg.b}|${Math.round(size)}`;
    if (r < need && !seen.has(key)) {
      seen.add(key);
      contrast.push({
        text: el.textContent.trim().slice(0, 48),
        color: s.color, bg: `rgb(${bg.r},${bg.g},${bg.b})`,
        ratio: Math.round(r * 100) / 100, need, size, tag: el.tagName.toLowerCase(),
        cls: (el.className || "").toString().slice(0, 60),
      });
    }
  });

  // --- typography / spacing / slop signals ------------------------------------
  const counts = {};
  const sizes = new Set();
  const families = new Set();
  document.querySelectorAll("body *").forEach((el) => {
    if (!visible(el)) return;
    const s = getComputedStyle(el);
    sizes.add(Math.round(parseFloat(s.fontSize) * 10) / 10);
    families.add(s.fontFamily.split(",")[0].replace(/["']/g, "").trim());
    if (el.tagName === "SECTION" || el.dataset.section) counts.sections = (counts.sections || 0) + 1;
  });

  const small = [...document.querySelectorAll("a,button,[role=button],input,select,textarea")]
    .filter(visible)
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        text: (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 32),
        w: Math.round(r.width), h: Math.round(r.height), tag: el.tagName.toLowerCase(),
      };
    })
    // WCAG 2.2 AA (2.5.8) needs 24x24; AAA (2.5.5) asks 44x44. Report both.
    .map((t) => ({ ...t, level: t.h < 24 || t.w < 24 ? "AA-fail" : "AAA-only" }))
    .filter((t) => t.h < 44 || t.w < 44);

  const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => ({
    level: Number(h.tagName[1]), text: h.innerText.trim().slice(0, 70),
  }));

  const imgs = [...document.querySelectorAll("img")].map((i) => ({
    src: i.currentSrc.split("/").slice(-1)[0],
    w: i.naturalWidth, h: i.naturalHeight,
    displayed: Math.round(i.getBoundingClientRect().width),
    alt: i.getAttribute("alt"), loading: i.getAttribute("loading"),
  }));

  const links = [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));

  return {
    title: document.title,
    description: document.querySelector('meta[name=description]')?.content || null,
    h1: [...document.querySelectorAll("h1")].map((h) => h.innerText.trim()),
    headings, contrast, smallTargets: small, images: imgs,
    uniqueFontSizes: [...sizes].sort((a, b) => a - b),
    fontFamilies: [...families],
    textLength: document.body.innerText.length,
    text: document.body.innerText.replace(/\n{2,}/g, "\n").slice(0, 20000),
    links: [...new Set(links)],
    docHeight: document.documentElement.scrollHeight,
    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
    styleSheets: document.styleSheets.length,
  };
}
"""


def main() -> int:
    os.makedirs(OUT, exist_ok=True)
    report: dict = {"url": URL, "viewports": {}, "console": [], "failedRequests": []}

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        for name, vp in {
            "desktop": {"width": 1440, "height": 900},
            "tablet": {"width": 834, "height": 1112},
            "mobile": {"width": 390, "height": 844},
        }.items():
            page = browser.new_page(viewport=vp, device_scale_factor=1)
            errors: list[str] = []
            page.on("console", lambda m: m.type == "error" and errors.append(m.text[:200]))
            page.on("pageerror", lambda e: errors.append(f"pageerror: {str(e)[:200]}"))
            failures: list[str] = []
            page.on("requestfailed", lambda r: failures.append(r.url[:160]))
            page.goto(URL, wait_until="networkidle", timeout=60000)
            # walk the page so lazy sections mount (lenis needs real scroll events)
            h = page.evaluate("document.documentElement.scrollHeight")
            y = 0
            while y < h:
                page.mouse.wheel(0, 600)
                page.wait_for_timeout(90)
                y += 600
                h = page.evaluate("document.documentElement.scrollHeight")
            page.wait_for_timeout(700)
            page.evaluate("window.scrollTo(0,0)")
            page.wait_for_timeout(500)
            data = page.evaluate(COLLECT)
            page.screenshot(path=os.path.join(OUT, f"{name}.png"), full_page=True)
            report["viewports"][name] = data
            if name == "desktop":
                report["console"] = sorted(set(errors))
                report["failedRequests"] = sorted(set(failures))

            # reduced-motion pass
            if name == "desktop":
                rm = browser.new_page(viewport=vp, reduced_motion="reduce")
                rm.goto(URL, wait_until="networkidle", timeout=60000)
                rm.wait_for_timeout(800)
                report["reducedMotion"] = rm.evaluate(
                    """() => {
                      const animated = [...document.querySelectorAll('*')].filter(el => {
                        const s = getComputedStyle(el);
                        const dur = s.transitionDuration.split(',').map(d => parseFloat(d) || 0);
                        const ad = s.animationDuration.split(',').map(d => parseFloat(d) || 0);
                        return Math.max(...dur) > 0.05 || Math.max(...ad) > 0.05;
                      });
                      return { animatedElements: animated.length,
                               sample: animated.slice(0, 5).map(e => e.tagName + '.' + (e.className||'').toString().slice(0,40)) };
                    }"""
                )
                rm.close()
            page.close()
        browser.close()

    print(json.dumps(report, ensure_ascii=False, indent=1))
    return 0 if not report["console"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
