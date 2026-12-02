#!/usr/bin/env bash
# Install the runtime back-ends for the skills in .claude/skills/.
#
#   Graphify   -> graphifyy (PyPI)   gives the `graphify` + `graphify-mcp` CLIs
#   Scrapling  -> scrapling[fetchers] gives `scrapling` + patchright chromium
#   Playwright -> playwright (python) + @playwright/mcp (node) + a chromium build
#
# Everything lands OUTSIDE the repo on purpose (a venv + a browser are ~1 GB);
# this script plus requirements.txt is the reproducible contract.
#
#   ./scripts/skill-runtimes/install.sh          # install / repair
#   ./scripts/skill-runtimes/verify.sh           # prove it works
#
# The script is idempotent and safe to re-run.

set -euo pipefail

RUNTIME_DIR="${SKILL_RUNTIMES_DIR:-$HOME/.local/share/skill-runtimes}"
VENV="$RUNTIME_DIR/venv"
BROWSER_CACHE="$HOME/.cache/ms-playwright"
LIB_DIR="$HOME/.local/lib/skill-chromium"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

say() { printf '\n\033[1m==> %s\033[0m\n' "$*"; }

# ---------------------------------------------------------------- python venv
say "Python venv at $VENV"
if [ ! -x "$VENV/bin/python" ]; then
  python3 -m venv "$VENV"
fi
"$VENV/bin/pip" install --quiet --upgrade pip
"$VENV/bin/pip" install --quiet -r "$HERE/requirements.txt"
"$VENV/bin/python" -m playwright install-deps chromium >/dev/null 2>&1 || true  # needs root/deb; ignore

# Behind a TLS-inspecting proxy (CI sandboxes, corporate MITM) Python's bundled
# certifi store does not know the proxy CA, while curl/apt do. Append the system
# bundle's extra CAs so requests/httpx (camoufox, scrapling, graphify) work.
CERT="$("$VENV/bin/python" -c 'import certifi; print(certifi.where())')"
for extra in /usr/local/share/ca-certificates/*.crt /etc/ssl/certs/*-ca.crt; do
  [ -f "$extra" ] || continue
  if ! grep -qF "$(awk '/BEGIN CERTIFICATE/{getline; print; exit}' "$extra")" "$CERT"; then
    cat "$extra" >> "$CERT"
    echo "    trusted extra CA: $extra"
  fi
done

# ------------------------------------------------------------------- browsers
# Preferred path: Playwright's own CDN. When that is unreachable (locked-down
# networks), fall back to a Chromium build shipped as an npm tarball and seed
# the exact directory layout both drivers look for.
chromium_revision() {  # $1 = python package that owns the driver (playwright|patchright)
  "$VENV/bin/python" - "$1" <<'PY'
import json, sys, pathlib, importlib.util
pkg = sys.argv[1]
spec = importlib.util.find_spec(pkg)
root = pathlib.Path(spec.origin).parent / "driver" / "package" / "browsers.json"
for b in json.loads(root.read_text())["browsers"]:
    if b["name"] == "chromium":
        print(b["revision"]); break
PY
}

install_browsers_online() {
  "$VENV/bin/python" -m playwright install chromium >/dev/null 2>&1
  "$VENV/bin/python" -m patchright install chromium >/dev/null 2>&1
}

seed_layout() {  # $1 = revision
  local rev="$1" chrome_dir="$BROWSER_CACHE/chromium-$1/chrome-linux64"
  local shell_dir="$BROWSER_CACHE/chromium_headless_shell-$1/chrome-headless-shell-linux64"
  mkdir -p "$chrome_dir" "$shell_dir"
  cp -f "$STAGED_CHROME" "$chrome_dir/chrome"
  cp -f "$STAGED_CHROME" "$shell_dir/chrome-headless-shell"
  chmod +x "$chrome_dir/chrome" "$shell_dir/chrome-headless-shell"
  touch "$BROWSER_CACHE/chromium-$rev/INSTALLATION_COMPLETE" \
        "$BROWSER_CACHE/chromium_headless_shell-$rev/INSTALLATION_COMPLETE"
}

say "Chromium for Playwright + patchright"
if [ -x "$BROWSER_CACHE/chromium-$(chromium_revision playwright)/chrome-linux64/chrome" ] &&
   [ -x "$BROWSER_CACHE/chromium-$(chromium_revision patchright)/chrome-linux64/chrome" ]; then
  echo "    already present"
elif install_browsers_online; then
  echo "    installed from cdn.playwright.dev"
else
  echo "    Playwright CDN unreachable - seeding from @sparticuz/chromium (npm)"
  work="$(mktemp -d)"
  ( cd "$work" && npm install --no-audit --no-fund --silent @sparticuz/chromium )
  node -e '
    const fs=require("fs"),zlib=require("zlib"),p=process.argv[1]+"/node_modules/@sparticuz/chromium/bin/";
    for (const [src,dst] of [["chromium.br","chrome"],["al2023.tar.br","al2023.tar"]])
      fs.writeFileSync(process.argv[1]+"/"+dst, zlib.brotliDecompressSync(fs.readFileSync(p+src)));
  ' "$work"
  mkdir -p "$LIB_DIR" "$work/al2023"
  tar -xf "$work/al2023.tar" -C "$work/al2023"
  cp -f "$work"/al2023/lib/*.so* "$LIB_DIR"/ 2>/dev/null || true
  cp -f "$work"/al2023/lib/*.chk "$LIB_DIR"/ 2>/dev/null || true
  STAGED_CHROME="$work/chrome"
  seed_layout "$(chromium_revision playwright)"
  seed_layout "$(chromium_revision patchright)"
  rm -rf "$work"
  echo "    seeded chromium-$(chromium_revision playwright) and chromium-$(chromium_revision patchright)"
  echo "    NOTE: this build needs extra shared libs, so use scripts/skill-runtimes/env.sh"
fi

# --------------------------------------------------------- Playwright MCP (node)
say "Playwright MCP server (for the /taste skill)"
if command -v playwright-mcp >/dev/null 2>&1; then
  echo "    already installed: $(playwright-mcp --version 2>/dev/null | tail -1)"
else
  npm install -g --no-audit --no-fund @playwright/mcp
fi

say "Done"
"$HERE/env.sh" --print
cat <<'EOF'

Next steps:
  source scripts/skill-runtimes/env.sh     # puts graphify/scrapling on PATH
  ./scripts/skill-runtimes/verify.sh       # smoke-test every runtime
EOF
