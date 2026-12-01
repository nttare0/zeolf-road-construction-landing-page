# Browser QA

Scripts that drive the built site in a real headless Chromium. They are not part
of the app build and are not imported anywhere.

## Why this needs a local library path

The sandbox has no `deb.debian.org` access, so the NSS libraries Chromium links
against (`libnss3`, `libnssutil3`, `libnspr4`) cannot be installed from apt.
They are therefore built from source and dropped in a scratch directory, and the
browser is pointed at it with `LD_LIBRARY_PATH`.

Build once (per sandbox, not per checkout):

```bash
# NSPR
curl -sL https://codeload.github.com/mozilla/nspr/tar.gz/refs/heads/main | tar xz -C /tmp/nspr-main --strip-components=1
mkdir -p /tmp/build && cd /tmp/build
env CC="gcc -m64" CFLAGS="-m64" /tmp/nspr-main/configure --prefix=/tmp/nssdist --enable-optimize --enable-64bit
make -j4 && make install

# NSS against it
pip install --break-system-packages gyp-next ninja
mkdir -p /tmp/nssbuild && cd /tmp/nssbuild
env NSS_ENABLE_WERROR=0 USE_64=1 GYP=gyp /tmp/nss-NSS_3_98_RTM/build.sh \
  -o --opt --disable-tests --with-nspr=/tmp/nssdist/include/nspr:/tmp/nssdist/lib

# collect
mkdir -p /tmp/chromelibs
cp /tmp/dist/Release/lib/*.so /tmp/chromelibs/
cp /tmp/nssdist/lib/libnspr4.so /tmp/nssdist/lib/libplc4.so /tmp/nssdist/lib/libplds4.so /tmp/chromelibs/
```

The NSS build stops on `signtool` (missing zlib) — that is a CLI tool, not a
library. All the shared objects Chromium needs are produced before it fails.

## Running

```bash
npm run build
npx vite preview --port 4173 --host 0.0.0.0 &

npm install --no-save playwright-core@1.65.1 @sparticuz/chromium@138 axe-core@4

LD_LIBRARY_PATH=/tmp/chromelibs node scripts/shot.mjs http://localhost:4173/
LD_LIBRARY_PATH=/tmp/chromelibs node scripts/axe.mjs
```

Use `localhost`, not `127.0.0.1` — Chromium's HTTPS upgrade path fails the
handshake against the loopback IP and the page never loads.

`@sparticuz/chromium` runs the browser single-process, so create one page per
browser and close the browser between runs. Reusing a single browser for several
pages segfaults on the second `newPage()`.

## Image variants

`python3 scripts/optimise-images.py` regenerates `public/images/responsive/`.
It reads the photographs in `public/images/` and writes sized WebP variants into
a sibling directory — never alongside the sources, because the sources include
names like `hma-asphalt.webp` that a naive `*-*.webp` glob will happily delete.

`src/lib/images.ts` declares which widths exist. **Keep the two in sync:** if a
width is declared but not generated, `vite preview` answers the request with the
SPA fallback, so the browser receives `index.html` for an `<img>` and renders a
broken-image icon rather than reporting a 404. Verify with:

```bash
python3 - <<'PY'
import re, os
from PIL import Image
plan = dict(re.findall(r'"?([a-z-]+)"?:\s*\[([0-9,\s]+)\]', open('src/lib/images.ts').read()))
for name, widths in plan.items():
    for w in [x.strip() for x in widths.split(',')]:
        p = f'public/images/responsive/{name}-{w}.webp'
        im = Image.open(p); im.load()
        print(('ok  ' if im.width == int(w) else 'BAD '), p, im.width)
PY
```
